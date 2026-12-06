# Minimal Parquet writer (PLAIN, UNCOMPRESSED, REQUIRED columns, one row group) for test fixtures.
import struct, json, sys

def varint(n):
    out = bytearray()
    while True:
        b = n & 0x7F; n >>= 7
        if n: out.append(b | 0x80)
        else: out.append(b); return bytes(out)
def zz(n): return varint((n << 1) ^ (n >> 63))

class S:  # thrift compact struct writer
    def __init__(s): s.b = bytearray(); s.last = 0
    def h(s, fid, t):
        d = fid - s.last
        if 0 < d <= 15: s.b.append((d << 4) | t)
        else: s.b.append(t); s.b += zz(fid)
        s.last = fid
    def i32(s, fid, v): s.h(fid, 5); s.b += zz(v); return s
    def i64(s, fid, v): s.h(fid, 6); s.b += zz(v); return s
    def str(s, fid, v): v = v.encode() if isinstance(v, str) else v; s.h(fid, 8); s.b += varint(len(v)) + v; return s
    def bool(s, fid, v): s.h(fid, 1 if v else 2); return s
    def st(s, fid, sub): s.h(fid, 12); s.b += sub.end(); return s
    def lst(s, fid, et, items):
        s.h(fid, 9); n = len(items)
        s.b.append((n << 4) | et) if n < 15 else (s.b.append(0xF0 | et), s.b.extend(varint(n)))
        for it in items:
            if et == 12: s.b += it.end()
            elif et == 8: v = it.encode(); s.b += varint(len(v)) + v
            elif et == 5: s.b += zz(it)
        return s
    def end(s): return bytes(s.b) + b"\x00"

# column spec: (name, physical, values, extra) physical: INT32 1, INT64 2, DOUBLE 5, BYTE_ARRAY 6
def encode(phys, vals):
    if phys == 1: return b"".join(struct.pack("<i", v) for v in vals)
    if phys == 2: return b"".join(struct.pack("<q", v) for v in vals)
    if phys == 5: return b"".join(struct.pack("<d", v) for v in vals)
    if phys == 6: return b"".join(struct.pack("<I", len(v)) + v for v in (x.encode() if isinstance(x, str) else x for x in vals))

def write(path, cols, kv=None):
    n = len(cols[0][2]); out = bytearray(b"PAR1"); chunks = []
    for name, phys, vals, ext in cols:
        data = encode(phys, vals)
        ph = S().i32(1, 0).i32(2, len(data)).i32(3, len(data)).st(5, S().i32(1, n).i32(2, 0).i32(3, 3).i32(4, 3)).end()
        off = len(out); out += ph + data
        md = S().i32(1, phys).lst(2, 5, [0, 3]).lst(3, 8, [name]).i32(4, 0).i64(5, n).i64(6, len(ph) + len(data)).i64(7, len(ph) + len(data)).i64(9, off)
        chunks.append(S().i64(2, off).st(3, md))
    schema = [S().str(4, "schema").i32(5, len(cols))]
    for name, phys, vals, ext in cols:
        e = S().i32(1, phys).i32(3, 0).str(4, name)
        if "converted" in ext: e.i32(6, ext["converted"])
        if "logical" in ext: e.st(10, ext["logical"])
        schema.append(e)
    rg = S().lst(1, 12, chunks).i64(2, len(out) - 4).i64(3, n)
    fm = S().i32(1, 1).lst(2, 12, schema).i64(3, n).lst(4, 12, [rg])
    if kv: fm.lst(5, 12, [S().str(1, k).str(2, v) for k, v in kv.items()])
    fm.str(6, "minipq (SKILL_JS5_ARCGIS fixtures)")
    meta = fm.end(); out += meta + struct.pack("<I", len(meta)) + b"PAR1"
    open(path, "wb").write(out)

STRING = {"converted": 0, "logical": S().st(1, S())}
DATE = {"converted": 6, "logical": S().st(6, S())}
def TIME(unit): return {"converted": 7 if unit == 1 else 8, "logical": S().st(7, S().bool(1, True).st(2, S().st(unit, S())))}
def TS(unit): return {"converted": 9 if unit == 1 else 10, "logical": S().st(8, S().bool(1, True).st(2, S().st(unit, S())))}

if __name__ == "__main__":
    out = sys.argv[1]
    C = [("Bogotá", -74.08, 4.61, 2600.0), ("Medellín", -75.57, 6.25, 1495.0), ("Cali", -76.53, 3.45, 1018.0)]
    nombres = [c[0] for c in C]; lon = [c[1] for c in C]; lat = [c[2] for c in C]; alt = [c[3] for c in C]
    # date-only / time-only / timestamps, 2020-01-01..03, 08:30:15.250 + i h
    dias = [18262 + i for i in range(3)]
    ms = [(8 + i) * 3600000 + 30 * 60000 + 15250 for i in range(3)]
    ts_ms = [(d * 86400000) + m for d, m in zip(dias, ms)]
    write(f"{out}/fechas-52.parquet", [("nombre", 6, nombres, STRING), ("lon", 5, lon, {}), ("lat", 5, lat, {}),
        ("dia", 1, dias, DATE), ("hora_ms", 1, ms, TIME(1)), ("hora_us", 2, [m * 1000 for m in ms], TIME(2)),
        ("ts_ms", 2, ts_ms, TS(1)), ("ts_us", 2, [t * 1000 for t in ts_ms], TS(2))])
    wkb = lambda t, *c: struct.pack("<BI", 1, t) + b"".join(struct.pack("<d", v) for v in c)
    pz = [wkb(1001, x, y, z) for x, y, z in zip(lon, lat, alt)]
    pm = [wkb(2001, x, y, i * 10.0) for i, (x, y) in enumerate(zip(lon, lat))]
    pzm = [wkb(3001, x, y, z, i * 10.0) for i, (x, y, z) in enumerate(zip(lon, lat, alt))]
    p2 = [wkb(1, x, y) for x, y in zip(lon, lat)]
    def geo(types, crs=False):
        col = {"encoding": "WKB", "geometry_types": types, "bbox": [-76.53, 3.45, -74.08, 6.25]}
        if crs: col["crs"] = {"type": "GeographicCRS", "name": "WGS 84", "id": {"authority": "EPSG", "code": 4326}}
        return {"geo": json.dumps({"version": "1.1.0", "primary_column": "geometry", "columns": {"geometry": col}})}
    for t, g in (("2d", p2), ("z", pz), ("m", pm), ("zm", pzm)):
        write(f"{out}/geoparquet-{t}-crs.parquet", [("nombre", 6, nombres, STRING), ("geometry", 6, g, {})], geo([{"2d": "Point", "z": "Point Z", "m": "Point M", "zm": "Point ZM"}[t]], True))
    write(f"{out}/geoparquet-z.parquet", [("nombre", 6, nombres, STRING), ("geometry", 6, pz, {})], geo(["Point Z"]))
    write(f"{out}/geoparquet-m.parquet", [("nombre", 6, nombres, STRING), ("geometry", 6, pm, {})], geo(["Point M"]))
    write(f"{out}/geoparquet-zm.parquet", [("nombre", 6, nombres, STRING), ("geometry", 6, pzm, {})], geo(["Point ZM"]))
    write(f"{out}/geoparquet-2d.parquet", [("nombre", 6, nombres, STRING), ("geometry", 6, p2, {})], geo(["Point"]))
    write(f"{out}/wkb-z.parquet", [("nombre", 6, nombres, STRING), ("geom", 6, pz, {})])
    pze = [struct.pack("<BI", 1, 0x80000001) + struct.pack("<ddd", x, y, z) for x, y, z in zip(lon, lat, alt)]
    write(f"{out}/wkb-z-ewkb.parquet", [("nombre", 6, nombres, STRING), ("geom", 6, pze, {})])
    print("ok")
