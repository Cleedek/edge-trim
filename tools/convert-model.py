"""Makes the model for removing backgrounds out of the BEN3 release (this tool isn't shipped in the package).

  python convert-model.py ben3.onnx     from huggingface.co/PramaLLC/BEN3; needs: onnx, onnxruntime

Writes three things into the project:
  vendor/ben3/ben3.onnx        what the model computes, step by step. Shipped in the package.
  lib/cutout-files.js          the list of the parts below with their checksums. Shipped too.
  dist/cutout-data/edge-trim/  the model's numbers in gzipped parts, for the server. People download them on demand.
Instead of the original it also takes a model that is already 16 bit (a name ending in fp16.onnx).

Fixed for one picture at a time, its fixed parts worked out ahead, 32 -> 16 bit.
The numbers it gives stay the same but for rounding.
"""
import gzip, hashlib, json, os, shutil, sys, tempfile
import onnx
from onnx import numpy_helper as nh
try:
    from onnxruntime.transformers.float16 import convert_float_to_float16
except ImportError:
    from float16 import convert_float_to_float16  # that one file on its own is enough

def fold(src, dst):
    import onnxruntime as o
    s = o.SessionOptions()
    s.graph_optimization_level = o.GraphOptimizationLevel.ORT_ENABLE_BASIC
    s.optimized_model_filepath = dst
    s.add_free_dimension_override_by_name('batch', 1)
    o.InferenceSession(src, s, providers=['CPUExecutionProvider'])

def half(m):
    m.graph.input[0].type.tensor_type.shape.dim[0].dim_value = 1
    return convert_float_to_float16(m, keep_io_types=True, op_block_list=['Resize'])

PART = 24_000_000  # small enough for any host, and an interrupted download loses little

def ship(m, path, out):
    """Moves the numbers out of the model into parts; returns their list."""
    name, blob = os.path.basename(path)[:-5] + '.bin', bytearray()
    for i in m.graph.initializer:
        if not i.HasField('raw_data'): i.CopyFrom(nh.from_array(nh.to_array(i), i.name))
        data = i.raw_data
        if len(data) < 1024: continue
        blob += bytes(-len(blob) % 16)
        i.ClearField('raw_data'); del i.external_data[:]
        i.data_location = onnx.TensorProto.EXTERNAL
        for k, v in (('location', name), ('offset', len(blob)), ('length', len(data))): i.external_data.add(key=k, value=str(v))
        blob += data
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'wb') as f: f.write(m.SerializeToString())
    parts = []
    for at in range(0, len(blob), PART):
        raw = bytes(blob[at:at + PART]); sha = hashlib.sha256(raw).hexdigest(); gz = gzip.compress(raw, 9, mtime=0)
        with open(f'{out}/{sha[:16]}.bin.gz', 'wb') as f: f.write(gz)
        parts.append({'sha': sha, 'size': len(raw), 'packed': len(gz)})
    return parts

if __name__ == '__main__':
    src, root = sys.argv[1], os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    out = f'{root}/dist/cutout-data/edge-trim'; os.makedirs(out, exist_ok=True)
    if src.endswith('fp16.onnx'): model = onnx.load(src)
    else:
        folded = os.path.join(tempfile.mkdtemp(), 'folded.onnx'); fold(src, folded)
        model = half(onnx.load(folded))
    parts = ship(model, f'{root}/vendor/ben3/ben3.onnx', out)
    shutil.copy(f'{root}/vendor/ben3/LICENSE.txt', out)  # has to go along with the numbers
    with open(f'{root}/dist/cutout-data/_headers', 'w') as f:
        f.write('/edge-trim/*\n  Access-Control-Allow-Origin: *\n  Cache-Control: public, max-age=31536000, immutable\n')
    with open(f'{root}/lib/cutout-files.js', 'w') as f:
        f.write('// Made by tools/convert-model.py: the parts of the data for removing backgrounds, with their checksums.\n'
                'globalThis.CUTOUT_FILES = ' + json.dumps(parts, indent=2) + ';\n')
