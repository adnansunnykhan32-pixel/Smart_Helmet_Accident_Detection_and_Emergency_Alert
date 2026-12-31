## 🎥 Project Demonstration

Watch our Sentinel Smart Helmet project demonstration:

https://github.com/user-attachments/assets/0f2875aa-8b26-41ed-912b-a7d25764e3f5


# Sentinel — Smart Helmet Accident Detection & Emergency Alert

> **Portfolio concept and browser simulation.** This repository does not connect to physical sensors, acquire live GPS, transmit SMS/calls, or contact emergency services. It is not a certified safety product and must not be relied on while riding.

![Sentinel project infographic](assets/diagrams/project-infographic.svg)

Sentinel explores a rider-first safety concept: a motion sensor in a helmet identifies a possible severe event, a paired phone checks in with the rider, and a future app could share a permissioned location with trusted contacts if the rider needs help. The repository includes an original responsive project website, visual system diagrams, and an interactive simulation that runs locally in a browser.

**[Open the interactive site](index.html)** · **[View the proposed architecture](assets/diagrams/system-architecture.svg)** · **[Read the detection notes](documentation/detection-method.md)**

## Contents

- [Problem statement](#problem-statement)
- [Proposed solution and objectives](#proposed-solution-and-objectives)
- [Features](#key-features)
- [Architecture](#system-architecture)
- [Hardware and software](#hardware-components)
- [Working principle](#working-principle)
- [Detection methodology](#accident-detection-methodology)
- [Mobile app, GPS, and notification workflow](#mobile-application-functionality)
- [Expected outcomes](#expected-outcomes)
- [Advantages, limitations, and safety](#advantages-limitations-and-safety)
- [Future improvements](#future-improvements)
- [Installation and usage](#installation-and-usage)
- [Visual assets and demo](#screenshots-and-demonstration)
- [Project structure](#project-structure)

## Problem statement

After a road incident, a rider may be unable to call for assistance or describe where help is needed. A conventional helmet does not communicate a possible impact to a rider's phone or help the rider share an incident location with chosen contacts. This project investigates how motion sensing and a companion-phone workflow might reduce the steps needed to ask for help.

This is a design and software prototype, not evidence that an automated detector can reliably identify real crashes. It does not replace safe riding, a certified helmet, emergency services, or a rider's judgment.

## Proposed solution and objectives

The proposed system combines a helmet-mounted inertial measurement unit (IMU), a low-power controller, a short-range connection to a phone, and a companion application. The phone would request operating-system location permission, present a rider check-in, and make a contact alert available only through a clearly defined confirmation/timeout policy.

Project objectives:

1. Explain a plausible end-to-end connected safety system without implying that unbuilt functions are operational.
2. Show how accelerometer and gyroscope signals can be considered together for an event candidate.
3. Demonstrate a transparent event → rider check-in → local notification-preview workflow without hardware.
4. Present original diagrams and a responsive, accessible portfolio website.
5. Identify engineering, privacy, validation, and safety work required before any field use.

## Key features

- Original helmet render, sensor-placement illustration, signal visualization, architecture and workflow diagrams, location-map art, and project infographic.
- Responsive single-page site with mobile navigation, reduced-motion support, scroll reveals, and hover feedback.
- Simulated normal motion, impact, and rotation scenarios, with telemetry and an illustrative cancellation countdown.
- Rider cancel and confirm controls. Confirmation produces a **local preview only**; countdown expiry does the same.
- Sample coordinates are visibly labeled **simulated** and are not requested from the device.
- No dependencies, accounts, API keys, backend, or build step are needed.

## System architecture

![Proposed Sentinel system architecture](assets/diagrams/system-architecture.svg)

### Proposed data path

1. **Helmet:** A secured IMU supplies accelerometer and gyroscope samples to a microcontroller.
2. **Local event logic:** The controller filters samples, applies a time-window rule, and emits an event candidate (the actual algorithm must be calibrated and tested).
3. **Phone link:** A future Bluetooth Low Energy (BLE) connection passes the event to a paired app.
4. **Rider and location:** The app displays a check-in and, with explicit permission, obtains a current phone location.
5. **Contact workflow:** The app presents a notification preview and follows a tested rider-confirmation/timeout policy. Delivery would require a separately implemented and secured communications provider or native phone capability.

The diagram is a target architecture, not a deployed system. The website simulator uses browser-generated values only.

## Hardware components

| Component | Purpose in a possible prototype | Status here |
|---|---|---|
| 6-axis IMU (accelerometer + gyroscope) | Measure linear acceleration and angular velocity | Simulated values only |
| Low-power microcontroller | Sample, filter, classify, and manage power | Not integrated |
| BLE radio | Link a helmet module to a paired phone | Not integrated |
| Protected battery and charging/power circuit | Provide monitored portable power | Not integrated |
| Helmet-safe mounting and enclosure | Retain electronics without compromising protective function | Not designed or safety-reviewed |
| Companion mobile app | Pair, request location permission, show check-in, manage contacts | Workflow concept only |

Part choice, mounting, ingress protection, charging, battery containment, temperature limits, and helmet compatibility would need review by qualified engineers. Do not modify a protective helmet for road use based on these concept drawings.

## Software requirements

- A modern browser with JavaScript enabled.
- Optional: Python 3 for the local static server command below.
- No package installation, build tool, API key, or network service is required. The optional Google Fonts import in the page falls back to local generic fonts if unavailable.

## Working principle

The conceptual workflow is:

1. Sample acceleration and angular velocity while the helmet module is active.
2. Filter noise and establish a calibrated baseline; check whether an event candidate exceeds a selected threshold for an appropriate duration.
3. Combine signal features and event context rather than treating one peak as proof of a crash.
4. If the event warrants review, send a compact candidate-event message to a paired app.
5. The app asks the rider whether they are okay and provides a visible cancellation action.
6. If the rider confirms or a carefully designed timeout policy applies, prepare a contact alert containing the event time and a permitted location.
7. Record delivery status and provide retry/failure handling in a real implementation—never silently claim success.

The live webpage models only steps 1–3 as synthetic numbers and steps 4–6 as an in-page interaction. It does not implement BLE, phone permissions, GPS, messaging, or delivery.

## Accident detection methodology

The demo has two explicit illustrative trigger examples:

- **Impact scenario:** simulated acceleration reaches 4.25 g, above the on-screen illustrative 3.2 g threshold.
- **Rotation scenario:** simulated angular change reaches 91.8°, above the on-screen illustrative 65° threshold.

These are UI demonstration values, **not validated crash thresholds or recommended production settings**. Real-world detection must account for sensor orientation, sampling rate, calibration, signal filtering, event duration, helmet movement relative to the head, expected riding vibration, dropping/handling, temperature, sensor saturation, and differences across riders and helmets. A production classifier would require a documented test protocol, representative data, false-positive and false-negative analysis, and independent safety review.

See [Detection and validation notes](documentation/detection-method.md) for a more detailed conceptual approach.

## Mobile application functionality

A future companion app could provide device pairing and status, rider/contact setup, permission explanations, event check-in, cancellation, location preview, notification history, and clear delivery/failure states. Contact details and location data should be minimized, encrypted in transit and at rest where applicable, and retained only as long as needed.

No mobile application is included in this repository. The website is a responsive front-end concept and its notification card is not a phone push notification.

## GPS location tracking

The demo displays **37.7749° N, 122.4194° W** as a fixed illustrative coordinate. It is a simulated example point, not the user's location, and the page never invokes the browser geolocation API. A real app should ask permission at the time location is needed, show the selected accuracy and timestamp, communicate when location is unavailable, and avoid sending stale coordinates as current.

## Emergency notification workflow

The concept sequence is motion event → rider check-in → location preview → trusted-contact alert. The demo has a 12-second local countdown, which can be canceled or manually confirmed. If it expires, the page displays the same local-only alert preview. All three outcomes are clearly simulated. No SMS, phone call, push, email, emergency-service message, or contact lookup is sent or attempted.

## Expected outcomes

- A readable explanation of an end-to-end IoT safety-system concept.
- A runnable interaction that illustrates the proposed user experience and event progression.
- An organized set of original project visuals and implementation notes.
- A concrete list of unresolved engineering and validation questions for future work.

These are deliverables of the repository, not claims about measured crash-detection performance or improved rider outcomes.

## Advantages, limitations, and safety

**Potential advantages of the concept:** motion information can trigger an optional check-in; a paired phone may provide location connectivity; a cancellation period can help handle accidental triggers; a clear event preview can make the intended workflow understandable.

**Limitations:** a motion event is not proof of an accident; phone battery, network coverage, permissions, BLE range, sensor placement, and software availability can all fail; a false alert can alarm contacts and a missed alert can create false confidence. The browser simulation has none of the physical system's failure modes because it does not connect to hardware.

**Safety boundary:** not a certified product, medical or emergency device, validated detector, or substitute for emergency services. No sensor testing, helmet testing, SMS delivery, GPS acquisition, or safety certification is claimed. Do not rely on this prototype for emergency response.

## Future improvements

1. Define requirements and a hazard analysis with experienced safety and embedded-systems reviewers.
2. Prototype sensor acquisition on a bench fixture; log units, timestamps, sample rates, calibration, and saturation.
3. Evaluate filtering and event rules using a controlled, ethically collected dataset; measure both false alarms and missed events.
4. Explore secure BLE pairing and an Android/iOS companion-app prototype with permission-first, timestamped location.
5. Define timeout, cancellation, offline, low-battery, and delivery-failure behavior with riders and emergency-response experts.
6. Review privacy, retention, threat model, helmet compatibility, battery safety, and applicable regulations before any field trial.

## Installation and usage

Clone or download the repository:

```bash
git clone https://github.com/adnansunnykhan32-pixel/Smart_Helmet_Accident_Detection_and_Emergency_Alert.git
cd Smart_Helmet_Accident_Detection_and_Emergency_Alert
```

Open `index.html` directly in a modern browser, or serve the files locally:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`. Select **Simulate impact** or **Simulate rotation**, then cancel or confirm the event. Use **Reset simulation** to start over. The countdown is 12 seconds; letting it expire displays a local preview only.

No install/build step is required. A static host such as GitHub Pages can serve the site from the repository root.

## Screenshots and demonstration

The desktop capture below shows the browser prototype; the original illustrations and diagrams that follow are source SVG assets and scale cleanly at different sizes.

![Desktop capture of the Sentinel concept website](screenshots/desktop.png)

| Visual | Preview |
|---|---|
| Smart helmet concept | ![Original Sentinel helmet illustration](assets/images/smart-helmet.svg) |
| Motion sensor placement | ![Illustrative helmet cutaway showing IMU and controller](assets/images/sensor-layout.svg) |
| Companion-app alert screen | ![Original smartphone concept with simulated rider check-in and cancellation control](assets/images/phone-alert.svg) |
| Accelerometer and gyroscope signals | ![Concept signal plot; not measured data](assets/diagrams/motion-signal.svg) |
| Proposed event workflow | ![Four-step event, rider check-in, location and contact preview flow](assets/diagrams/emergency-flow.svg) |
| Simulated location graphic | ![Illustrative map graphic with simulated pin](assets/diagrams/location-map.svg) |

No physical-device photographs or field-test screenshots are included because no hardware or real emergency integration has been tested. See [`screenshots/README.md`](screenshots/README.md) for capture notes.

## Project structure

```text
.
├── assets/
│   ├── diagrams/       # Original SVG architecture, workflow, and signal diagrams
│   └── images/         # Original helmet and sensor-placement illustrations
├── css/
│   └── styles.css      # Responsive visual system and motion effects
├── documentation/
│   └── detection-method.md
├── js/
│   └── app.js          # Browser-only simulation and accessible UI behavior
├── screenshots/
│   └── README.md
├── index.html
└── README.md
```

## License and attribution

All diagrams and illustrations in this repository were created for this project and are original SVG artwork. No third-party stock image, external illustration, or remotely loaded font is embedded. No software license has been assigned yet.
