"""Stand-in for MicroPython's ``network`` module (simulated board): the laptop is always online."""

STA_IF, AP_IF = 0, 1
STAT_IDLE, STAT_CONNECTING, STAT_GOT_IP = 1000, 1001, 1010


class WLAN:
    def __init__(self, interface: int) -> None:
        self._active = False

    def active(self, on: bool | None = None) -> bool:
        if on is not None:
            self._active = on
        return self._active

    def connect(self, ssid: str, password: str | None = None) -> None:
        pass

    def disconnect(self) -> None:
        pass

    def isconnected(self) -> bool:
        return True

    def status(self, param: str | None = None) -> int:
        return -50 if param == "rssi" else STAT_GOT_IP

    def ifconfig(self) -> tuple[str, str, str, str]:
        return ("127.0.0.1", "255.0.0.0", "127.0.0.1", "127.0.0.1")
