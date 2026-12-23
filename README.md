# Zellvengers

3D-Weltraum-Shooter im Browser, für einen bis drei Spieler auf getrennten Geräten.

- `game.js`: Grafik, Level, Spielablauf, Mehrspieler und Menüs. Level, Gegner und Preise stehen im Abschnitt „Spielinhalte“.
- `config.js`: Adresse der gemeinsamen Highscore-Tabelle (leer = nur auf dem Gerät).
- `sw.js`: macht das Spiel offline spielbar. Bei jeder neuen Fassung `VERSION` erhöhen.
- `vendor/`: three.js (MIT), PeerJS (MIT) und die Schrift Saira Condensed (OFL).

Es gibt keinen Build-Schritt. Zum Ausprobieren reicht ein kleiner Webserver, zum Beispiel `npx serve`.
