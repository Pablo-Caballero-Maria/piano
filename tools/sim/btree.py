"""Stand-in for MicroPython's ``btree`` (simulated board, tests): a sorted key/value store saved
(with pickle) into the file object it's given. The calls esp32/kv.py uses."""

import pickle
from collections.abc import Iterator
from typing import IO

INCL = 1


def open(f: IO[bytes], **kwargs: object) -> "_DB":
    return _DB(f)


class _DB:
    def __init__(self, f: IO[bytes]) -> None:
        self.f = f
        f.seek(0)
        data = f.read()
        self.d: dict[bytes, bytes] = pickle.loads(data) if data else {}

    def __getitem__(self, k: bytes) -> bytes:
        return self.d[bytes(k)]

    def __setitem__(self, k: bytes, v: bytes) -> None:
        self.d[bytes(k)] = bytes(v)

    def __delitem__(self, k: bytes) -> None:
        del self.d[bytes(k)]

    def __contains__(self, k: bytes) -> bool:
        return bytes(k) in self.d

    def __iter__(self) -> Iterator[bytes]:
        return iter(sorted(self.d))

    def get(self, k: bytes, default: bytes | None = None) -> bytes | None:
        return self.d.get(bytes(k), default)

    def keys(self, start: bytes | None = None, end: bytes | None = None, flags: int = 0) -> Iterator[bytes]:
        for k in sorted(self.d):
            if start is not None and k < bytes(start):
                continue
            if end is not None and (k > bytes(end) or (k == bytes(end) and not flags & INCL)):
                break
            yield k

    def flush(self) -> None:
        self.f.seek(0)
        self.f.truncate()
        self.f.write(pickle.dumps(self.d))
        self.f.flush()

    def close(self) -> None:
        self.flush()
