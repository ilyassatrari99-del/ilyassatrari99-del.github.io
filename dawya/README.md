# Dawya, estate agency (example site)
Idea: "dar dawya", a home full of light. The sun is computed for Casablanca (date, hour, way the windows face) and drawn into one real photograph.

- js/config.js: WhatsApp number, homes, prices, window direction (`facing`), height of the building opposite (`low`), purchase fees, loan and rent rules.
- index.html (French) and js/text.js (English and shared words).
- js/sun.js: sun position and sunlit hours. Morocco is on UTC+0 since 20 September 2026.
- js/light.js: WebGL, draws only when the hour, season or direction changes. Without WebGL the still picture stays.
- Fees: registration 4 %, land registry 1.5 % + 100 DH (checked December 2026). Agency fee, loan rate, deposit and prices are examples.
- To use another room photo: measure it again (source-tools: geo.py, dep.py, fit.py, prep.py, poster.js).

Photos: Pexels 6758504 (room; TV and ceiling spots retouched out), 6758511, 6758514, 6758515, 6758521, 6933854, 6933855, 6933856, 6933861, 5563466, 5563470, 5563473, 21273692, 21273694, 7533840, 7533846, 7533847, 7533850, 7195862 to 7195865, 7195873, 7195874, 7195875, 7195883, 7031712, 7031718, 7031719, 7031720, 40807980 to 40807983, 37787977.
Fonts: Reem Kufi, Instrument Sans (SIL Open Font License).
