# De'Longhi Coffee Link

Überwachen Sie Ihre WLAN-Kaffeemaschinen von De'Longhi in Gladys, über die Coffee Link-Cloud.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **De'Longhi Coffee Link** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Öffnen Sie den Reiter **Konfiguration** und füllen Sie aus:

- **Cloud-Region**: Europa oder Amerika, je nach Ihrem Coffee Link-Konto;
- **E-Mail** und **Passwort**: Ihr Coffee Link-Konto;
- **Cloud-App-ID** und **-Secret**: die der Coffee Link-App (Ayla Networks-Cloud). De'Longhi veröffentlicht sie nicht, Sie müssen sie selbst beschaffen;
- **Aktualisierungsintervall**: wie oft die Cloud gelesen wird (mindestens eine Minute).

Prüfen Sie das Konto mit **Verbindung testen** und speichern Sie.

## Verwendung

Öffnen Sie die Erkennung der Integration: Jede Maschine Ihres Kontos wird als Gerät mit einem Sensor _Mit der Cloud verbunden_ angeboten. Der Status folgt der Cloud-Verbindung der Maschine und wird im Aktualisierungsintervall gelesen.

## Szenen und Dashboards

- **Auslöser**: _Maschine online_ und _Maschine offline_, mit Filter auf die Maschine und deren Namen als Variable.
- **Aktion**: _Maschinen aktualisieren_ liest die Cloud sofort und liefert die Anzahl gefundener und online befindlicher Maschinen.
- **Widget**: _Kaffeemaschinen_ zeigt den Verbindungsstatus jeder Maschine und eine Aktualisieren-Schaltfläche.

## Einschränkungen

Die Integration überwacht die Maschinen nur: Befehle (Zubereitung, Ein/Aus) nutzen ein proprietäres Protokoll und werden nicht unterstützt. Sie nutzt die Cloud der Coffee Link-App inoffiziell, De'Longhi kann sie ändern. Nur Cloud-Zugriff.
