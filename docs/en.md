# De'Longhi Coffee Link

Monitor your De'Longhi Wi-Fi coffee machines from Gladys, through the Coffee Link cloud.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **De'Longhi Coffee Link** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab and fill in:

- **Cloud region**: Europe or Americas, depending on your Coffee Link account;
- **Email** and **Password**: your Coffee Link account;
- **Cloud app identifier** and **secret**: those of the Coffee Link mobile app (Ayla Networks cloud). De'Longhi does not publish them, so you have to provide them yourself;
- **Refresh interval**: how often the cloud is read (one minute minimum).

Use **Test the connection** to check the account, then save.

## Usage

Open the integration's discovery screen: each machine of your account is offered as a device with a _Connected to the cloud_ sensor. The state follows the cloud connection of the machine, read at the refresh interval.

## Scenes and dashboards

- **Triggers**: _Machine online_ and _Machine offline_, with a filter on the machine and the machine name as a variable.
- **Action**: _Refresh the machines_ reads the cloud right away and returns the number of machines found and online.
- **Widget**: _Coffee machines_ shows the connection state of each machine and a refresh button.

## Limits

The integration only monitors the machines: brewing and power commands use a proprietary protocol and are not supported. It relies on an unofficial use of the cloud used by the Coffee Link app, which De'Longhi may change. Access is cloud only.
