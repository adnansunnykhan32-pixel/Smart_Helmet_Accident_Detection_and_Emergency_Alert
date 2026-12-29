# Detection and validation notes

This note describes an engineering direction for the concept. It is not a validated algorithm or a prescription for a safety product.

## Available signals

A six-axis IMU provides three accelerometer channels and three gyroscope channels. The accelerometer measures specific force including gravity; the gyroscope measures angular velocity. Sensor axes are device-relative, so mounting orientation and calibration have to be known before interpreting the samples.

Possible derived features include:

- Acceleration magnitude: `sqrt(ax² + ay² + az²)`.
- Change in acceleration magnitude relative to a calibrated baseline.
- Angular-velocity magnitude: `sqrt(gx² + gy² + gz²)`.
- Integrated orientation change over a bounded window, with drift and wraparound handled.
- Duration, peak, rate of change, and signal quality / saturation indicators.

Units, axis convention, sampling interval, sensor range, and filtering need to be recorded alongside every sample.

## Candidate event logic

An eventual implementation could use a short rolling window and a state machine:

1. Validate sensor status and timestamps; reject stale, saturated, or incomplete windows.
2. Apply a documented filter and orientation-aware baseline.
3. Compute independent acceleration and angular-motion features.
4. Raise a candidate when a calibrated feature combination persists for a defined duration; maintain a separate threshold/hysteresis for clearing the candidate.
5. Apply a recovery or posture/context check where appropriate, then send only an event candidate to the phone.
6. Keep the rider confirmation and contact-notification policy outside the low-level detector so that each part can be tested independently.

The website skips actual signal processing: its “impact” and “rotation” controls assign illustrative sample values. The changing idle values are random UI motion, not sampled data.

## Validation plan before any safety claim

- Build a bench fixture and verify sensor axes, timestamps, sample-rate stability, range, and repeatability.
- Create a documented, controlled test matrix for mounting variation, orientations, ordinary handling, road-like vibration, and controlled impact/rotation events. Do not conduct hazardous tests on riders.
- Define ground truth independently of the algorithm; blind event labeling where practical.
- Report false positives and false negatives, confidence intervals, missing-data behavior, and test population/conditions. Do not rely on overall accuracy alone for a rare event.
- Test communication loss, phone permissions, stale GPS, low battery, clock skew, reboot, and UI interruption.
- Review the design with qualified helmet, embedded, privacy, and emergency-response specialists before field evaluation.

## Safety and privacy considerations

A helmet attachment or modification could affect protective performance. The sensor should not be marketed as reliable crash detection absent substantial evidence and applicable certification. Location and contact data are sensitive; collect only when needed, explain the use, protect transmission and storage, and make retention/deletion behavior explicit. Ensure an alert path never presents a success state when delivery is unknown or failed.
