"""Stand-in for MicroPython's ``machine`` module (simulated board): the buzzer's PWM reports what
it plays through ``on_tone``; ``reset()`` raises :class:`Reset` for the simulator to restart."""

from collections.abc import Callable
from typing import NoReturn

on_tone: Callable[[int], None] | None = None  # callback(freq Hz, 0 = silence), set by tools/fake_board.py


class Reset(Exception):
    """machine.reset() was called."""


def reset() -> NoReturn:
    raise Reset()


class Pin:
    OUT = 1
    IN = 0

    def __init__(self, n: int, mode: int | None = None) -> None:
        self.n, self._v = n, 0

    def value(self, v: int | None = None) -> int | None:
        if v is None:
            return self._v
        self._v = v
        return None


class PWM:
    def __init__(self, pin: Pin, freq: int = 440) -> None:
        self._freq, self._duty = freq, 0

    def freq(self, f: int | None = None) -> int | None:
        if f is None:
            return self._freq
        self._freq = f
        self._report()
        return None

    def duty_u16(self, d: int | None = None) -> int | None:
        if d is None:
            return self._duty
        self._duty = d
        self._report()
        return None

    def _report(self) -> None:
        if on_tone:
            on_tone(self._freq if self._duty else 0)

    def deinit(self) -> None:
        self._duty = 0


class RTC:
    def datetime(self, t: tuple[int, ...] | None = None) -> tuple[int, ...] | None:
        return t
