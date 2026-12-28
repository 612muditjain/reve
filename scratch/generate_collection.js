const fs = require('fs');
const path = require('path');

const collection = {
  info: {
    _postman_id: "a1b2c3d4-e5f6-47a8-b9c0-d1e2f3a4b5c6",
    name: "Yumantra Cosmic Vedic Astrology & Admin API",
    description: "Complete, production-grade Postman collection for all 130+ user-facing and admin endpoints of the Yumantra Vedic Astrology Node.js/Express/MongoDB backend.\n\nIncludes:\n- User Authentication & Automatic JWT Bearer token capture\n- Admin Authentication & Automatic Admin JWT Bearer token capture\n- Swiss Ephemeris astronomical calculations (Kundli, Divisional Charts, Panchang)\n- 25-Module Advanced Vedic Astrology Reports\n- 36 Gunas Ashta Koota Matchmaking\n- Daily Horoscopes & Category Forecasts (Love, Career, Money, Health, Vastu, etc.)\n- Astro-Tarot with daily draws\n- Gemini AI Palmistry\n- OpenStreetMap Geocoding Location Search\n- Astrologer Q&A and VIP Membership Plans\n- User Activity Tracking & Session Management\n- Complete Admin Suite: User Management, Vedic Reports, CMS/Content, Analytics & Retention Cohorts, Pricing Plans & Orders, Tarot Deck, and Numerology Templates.",
    schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  variable: [
    {
      key: "baseUrl",
      value: "http://localhost:5000",
      type: "string",
      description: "Backend base server URL"
    },
    {
      key: "token",
      value: "",
      type: "string",
      description: "User JWT Bearer Token automatically set upon User Login or Signup"
    },
    {
      key: "adminToken",
      value: "",
      type: "string",
      description: "Admin JWT Bearer Token automatically set upon Admin Login"
    }
  ],
  auth: {
    type: "bearer",
    bearer: [
      {
        key: "token",
        value: "{{token}}",
        type: "string"
      }
    ]
  },
  item: [
    // ----------------------------------------------------
    // FOLDER 0: System & Health Check
    // ----------------------------------------------------
    {
      name: "0. System & Health Check",
      item: [
        {
          name: "Health Check & Status",
          request: {
            auth: { type: "noauth" },
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/",
              host: ["{{baseUrl}}"],
              path: [""]
            },
            description: "Checks if the Yumantra Cosmic Vedic Astrology backend server is live, operational, and connected."
          },
          response: []
        }
      ]
    },

    // ----------------------------------------------------
    // FOLDER 1: Authentication & User Profile
    // ----------------------------------------------------
    {
      name: "1. Authentication & User Profile",
      item: [
        {
          name: "Signup (Register User)",
          event: [
            {
              listen: "test",
              script: {
                exec: [
                  "if (pm.response.code === 201 || pm.response.code === 200) {",
                  "    var json = pm.response.json();",
                  "    if (json.data && json.data.token) {",
                  "        pm.collectionVariables.set('token', json.data.token);",
                  "        console.log('User token automatically captured and set!');",
                  "    }",
                  "}"
                ],
                type: "text/javascript"
              }
            }
          ],
          request: {
            auth: { type: "noauth" },
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                name: "Cosmic Seeker",
                email: "seeker@yumantra.com",
                password: "Password123",
                gender: "male",
                dateOfBirth: "1998-10-14",
                timeOfBirth: "10:15",
                placeOfBirth: "New Delhi, India",
                latitude: 28.6139,
                longitude: 77.2090
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/auth/signup",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "auth", "signup"]
            },
            description: "Registers a new user, calculates Swiss Ephemeris Kundli, generates complete 25-module Vedic report, and returns JWT token."
          },
          response: []
        },
        {
          name: "Login User",
          event: [
            {
              listen: "test",
              script: {
                exec: [
                  "if (pm.response.code === 200) {",
                  "    var json = pm.response.json();",
                  "    if (json.data && json.data.token) {",
                  "        pm.collectionVariables.set('token', json.data.token);",
                  "        console.log('User token successfully captured and stored in collection variable {{token}}');",
                  "    }",
                  "}"
                ],
                type: "text/javascript"
              }
            }
          ],
          request: {
            auth: { type: "noauth" },
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                email: "user@yumantra.com",
                password: "Password123"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/auth/login",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "auth", "login"]
            },
            description: "Authenticates existing user with email & password. Automatically saves JWT token in {{token}} collection variable."
          },
          response: []
        },
        {
          name: "Get Current User Details (Me)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/auth/me",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "auth", "me"]
            },
            description: "Returns currently authenticated user data (excluding password)."
          },
          response: []
        },
        {
          name: "Get User Profile",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/auth/profile",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "auth", "profile"]
            },
            description: "Fetches user profile details including birth details and astrological markers."
          },
          response: []
        },
        {
          name: "Update Profile & Recalculate Kundli",
          request: {
            method: "PUT",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                name: "Cosmic Seeker",
                phone: "+919876543210",
                dateOfBirth: "1998-10-14",
                timeOfBirth: "10:15",
                placeOfBirth: "New Delhi, India",
                latitude: 28.6139,
                longitude: 77.2090
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/auth/profile",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "auth", "profile"]
            },
            description: "Updates user profile and automatically triggers re-calculation of Swiss Ephemeris Kundli and 25-Module Vedic Report."
          },
          response: []
        },
        {
          name: "Change Password",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                currentPassword: "Password123",
                newPassword: "NewSecurePassword456"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/auth/change-password",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "auth", "change-password"]
            },
            description: "Changes the authenticated user's password after validating current password."
          },
          response: []
        },
        {
          name: "Forgot Password (Request OTP)",
          request: {
            auth: { type: "noauth" },
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                email: "user@yumantra.com"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/auth/forgot-password",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "auth", "forgot-password"]
            },
            description: "Sends a password reset OTP to the email address when an account exists."
          },
          response: []
        },
        {
          name: "Reset Password (Verify OTP)",
          request: {
            auth: { type: "noauth" },
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                email: "user@yumantra.com",
                otp: "123456",
                newPassword: "NewSecurePassword456"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/auth/reset-password",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "auth", "reset-password"]
            },
            description: "Verifies the emailed OTP and sets the user's new password."
          },
          response: []
        },
        {
          name: "Get Saved Charts (Family / Friends)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/auth/saved-charts",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "auth", "saved-charts"]
            },
            description: "Lists all saved family and friend charts stored under the user account."
          },
          response: []
        },
        {
          name: "Add Saved Chart (Family / Friend)",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                personName: "Aarav Sharma",
                relation: "Brother",
                gender: "male",
                dateOfBirth: "2001-07-20",
                timeOfBirth: "14:45",
                placeOfBirth: "Jaipur, Rajasthan, India",
                latitude: 26.9124,
                longitude: 75.7873
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/auth/saved-charts",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "auth", "saved-charts"]
            },
            description: "Calculates Swiss Ephemeris Kundli and 25-module report for a family/friend and saves into user's savedCharts array."
          },
          response: []
        },
        {
          name: "Delete Saved Chart",
          request: {
            method: "DELETE",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/auth/saved-charts/:chartId",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "auth", "saved-charts", ":chartId"],
              variable: [
                {
                  key: "chartId",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the saved chart to remove"
                }
              ]
            },
            description: "Deletes a specific saved chart by its MongoDB _id."
          },
          response: []
        }
      ]
    },

    // ----------------------------------------------------
    // FOLDER 2: Swiss Ephemeris Kundli & Divisional Charts
    // ----------------------------------------------------
    {
      name: "2. Swiss Ephemeris Kundli & Charts",
      item: [
        {
          name: "Calculate Kundli (GET Query)",
          request: {
            auth: { type: "noauth" },
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/kundli?name=Cosmic%20Seeker&dob=2001-12-06&tob=16:30&lat=25.3463&lng=74.6364&tab=all",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "kundli"],
              query: [
                { key: "name", value: "Cosmic Seeker" },
                { key: "dob", value: "2001-12-06" },
                { key: "tob", value: "16:30" },
                { key: "lat", value: "25.3463" },
                { key: "lng", value: "74.6364" },
                { key: "tab", value: "all", description: "Options: general, charts, dasha, dosha, remedies, all" },
                { key: "refresh", value: "false", description: "Set true to bypass cache" }
              ]
            },
            description: "Calculates complete Swiss Ephemeris Kundli using GET query parameters. Supports tab filtering and 24h caching."
          },
          response: []
        },
        {
          name: "Calculate Kundli (POST Body)",
          request: {
            auth: { type: "noauth" },
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                name: "Cosmic Seeker",
                dateOfBirth: "2001-12-06",
                timeOfBirth: "16:30",
                placeOfBirth: "Bhilwara, Rajasthan, India",
                latitude: 25.3463,
                longitude: 74.6364,
                tab: "all"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/kundli",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "kundli"]
            },
            description: "Calculates complete Swiss Ephemeris Kundli using JSON request body."
          },
          response: []
        },
        {
          name: "Get My Kundli (Logged-in User)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/my-kundli?tab=all",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "my-kundli"],
              query: [
                { key: "tab", value: "all", description: "Options: general, charts, dasha, dosha, remedies, all" }
              ]
            },
            description: "Generates or retrieves cached Kundli for the currently authenticated user using stored birth coordinates."
          },
          response: []
        },
        {
          name: "Get My Kundli - General Tab",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/my-kundli?tab=general",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "my-kundli"],
              query: [
                { key: "tab", value: "general" }
              ]
            },
            description: "Returns general details: Lagna, Moon sign, Sun sign, Nakshatra, Pada, Manglik status, Avakahada, Favourable points."
          },
          response: []
        },
        {
          name: "Get My Kundli - Charts Tab",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/my-kundli?tab=charts",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "my-kundli"],
              query: [
                { key: "tab", value: "charts" }
              ]
            },
            description: "Returns Kundli charts: Lagna D1, Navamsha D9, Chalit Table, Shodashvarga Table."
          },
          response: []
        },
        {
          name: "Get My Kundli - Dasha Tab",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/my-kundli?tab=dasha",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "my-kundli"],
              query: [
                { key: "tab", value: "dasha" }
              ]
            },
            description: "Returns Vimshottari Dasha timeline, Yogini Dasha, and Char Dasha system."
          },
          response: []
        },
        {
          name: "Get My Kundli - Dosha Tab",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/my-kundli?tab=dosha",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "my-kundli"],
              query: [
                { key: "tab", value: "dosha" }
              ]
            },
            description: "Returns Dosha analysis: Manglik Dosh, Sade Sati phases, Kaal Sarp Dosh report."
          },
          response: []
        },
        {
          name: "Get My Kundli - Remedies Tab",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/my-kundli?tab=remedies",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "my-kundli"],
              query: [
                { key: "tab", value: "remedies" }
              ]
            },
            description: "Returns Lal Kitab remedies, life predictions, Varshapal solar return, and Shadbala & Bhavbala."
          },
          response: []
        },
        {
          name: "Get All 10 Divisional Charts (GET)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/divisional-charts",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "divisional-charts"]
            },
            description: "Computes all 10 classical Vedic Divisional Charts (D1 Rashi, D2 Hora, D3 Drekkana, D4 Chaturthamsha, D7 Saptamsha, D9 Navamsha, D10 Dashamsha, D12 Dwadashamsha, D16 Shodashamsha, D20 Vimshamsha, D24 Chaturvimshamsha, D27 Saptavimshamsha, D30 Trimshamsha, D60 Shashtiamsha)."
          },
          response: []
        },
        {
          name: "Calculate Divisional Charts (POST)",
          request: {
            method: "POST",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/divisional-charts",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "divisional-charts"]
            },
            description: "POST variant for calculating divisional charts."
          },
          response: []
        }
      ]
    },

    // ----------------------------------------------------
    // FOLDER 3: 25-Module Advanced Vedic Astrology Reports
    // ----------------------------------------------------
    {
      name: "3. 25-Module Advanced Vedic Reports",
      item: [
        {
          name: "Full 25-Module Report (GET)",
          request: {
            auth: { type: "noauth" },
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/full-report?personName=Cosmic%20Seeker&dob=1995-10-15&tob=16:30&pob=Bhilwara,%20India&latitude=25.3478&longitude=74.6393&gender=male",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "full-report"],
              query: [
                { key: "personName", value: "Cosmic Seeker" },
                { key: "dob", value: "1995-10-15" },
                { key: "tob", value: "16:30" },
                { key: "pob", value: "Bhilwara, India" },
                { key: "latitude", value: "25.3478" },
                { key: "longitude", value: "74.6393" },
                { key: "gender", value: "male" }
              ]
            },
            description: "Calculates complete 25-module Swiss Ephemeris report and syncs to MongoDB Compass (VedicReport collection)."
          },
          response: []
        },
        {
          name: "Full 25-Module Report (POST)",
          request: {
            auth: { type: "noauth" },
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                personName: "Cosmic Seeker",
                gender: "male",
                dateOfBirth: "1995-10-15",
                timeOfBirth: "16:30",
                placeOfBirth: "Bhilwara, Rajasthan, India",
                latitude: 25.3478,
                longitude: 74.6393,
                refresh: false
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/full-report",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "full-report"]
            },
            description: "POST variant to generate complete 25-module Vedic report."
          },
          response: []
        },
        {
          name: "Get My Full Vedic Report",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/my-full-report",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "my-full-report"]
            },
            description: "Generates or retrieves complete 25-module Vedic report for the currently authenticated user."
          },
          response: []
        },
        {
          name: "Module: Avakahada Chakra",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                personName: "Cosmic Seeker",
                dateOfBirth: "1995-10-15",
                timeOfBirth: "16:30",
                latitude: 25.3478,
                longitude: 74.6393
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/avakahada-chakra",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "avakahada-chakra"]
            },
            description: "Returns Avakahada Chakra, Favourable Points, and Ghatak Chakra."
          },
          response: []
        },
        {
          name: "Module: Navamsha D9 Chart",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                personName: "Cosmic Seeker",
                dateOfBirth: "1995-10-15",
                timeOfBirth: "16:30",
                latitude: 25.3478,
                longitude: 74.6393
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/navamsha-chart",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "navamsha-chart"]
            },
            description: "Returns Lagna Chart, Navamsha Chart, and Shodashvarga Table."
          },
          response: []
        },
        {
          name: "Module: Dasha Report (Vimshottari, Yogini, Char)",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                personName: "Cosmic Seeker",
                dateOfBirth: "1995-10-15",
                timeOfBirth: "16:30",
                latitude: 25.3478,
                longitude: 74.6393
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/dasha-report",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "dasha-report"]
            },
            description: "Returns full Vimshottari Dasha timeline, Yogini Dasha, and Char Dasha system."
          },
          response: []
        },
        {
          name: "Module: Ashtakvarga & Prastharashtakvarga",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                personName: "Cosmic Seeker",
                dateOfBirth: "1995-10-15",
                timeOfBirth: "16:30",
                latitude: 25.3478,
                longitude: 74.6393
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/ashtakvarga-report",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "ashtakvarga-report"]
            },
            description: "Returns Ashtakvarga bindu points table and Prastharashtakvarga breakdown."
          },
          response: []
        },
        {
          name: "Module: Dosha Reports (Manglik, Sade Sati, Kaal Sarp)",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                personName: "Cosmic Seeker",
                dateOfBirth: "1995-10-15",
                timeOfBirth: "16:30",
                latitude: 25.3478,
                longitude: 74.6393
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/dosha-reports",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "dosha-reports"]
            },
            description: "Returns comprehensive Manglik Dosha, Shani Sade Sati transit cycle, Kaal Sarpa Dosha, and Lal Kitab reports."
          },
          response: []
        },
        {
          name: "Module: Jaimini System & Karakas",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                personName: "Cosmic Seeker",
                dateOfBirth: "1995-10-15",
                timeOfBirth: "16:30",
                latitude: 25.3478,
                longitude: 74.6393
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/jaimini-report",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "jaimini-report"]
            },
            description: "Returns Jaimini 7 Chara Karakas (Atmakaraka, Amatyakaraka, etc.) and Char Dasha System."
          },
          response: []
        },
        {
          name: "Get My Saved Vedic Reports (List)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/saved-reports",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "saved-reports"]
            },
            description: "Returns all saved 25-module reports stored in MongoDB for the current user."
          },
          response: []
        },
        {
          name: "Get Saved Vedic Report by ID",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/saved-reports/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "saved-reports", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Vedic Report"
                }
              ]
            },
            description: "Retrieves a specific full 25-module Vedic Astrology report from MongoDB by its ID."
          },
          response: []
        },
        {
          name: "Delete Saved Vedic Report by ID",
          request: {
            method: "DELETE",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/saved-reports/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "saved-reports", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Vedic Report to delete"
                }
              ]
            },
            description: "Deletes a saved 25-module report from MongoDB."
          },
          response: []
        }
      ]
    },

    // ----------------------------------------------------
    // FOLDER 4: Ashta Koota Matchmaking (Gun Milan)
    // ----------------------------------------------------
    {
      name: "4. Ashta Koota Matchmaking (36 Gunas)",
      item: [
        {
          name: "Gun Milan (36 Gunas Calculation)",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                person1: {
                  name: "Rahul Verma",
                  dateOfBirth: "1996-04-12",
                  timeOfBirth: "11:30",
                  placeOfBirth: "New Delhi, India",
                  latitude: 28.6139,
                  longitude: 77.2090
                },
                person2: {
                  name: "Pooja Sharma",
                  dateOfBirth: "1998-08-25",
                  timeOfBirth: "15:45",
                  placeOfBirth: "Jaipur, Rajasthan, India",
                  latitude: 26.9124,
                  longitude: 75.7873
                }
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/gun-milan",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "gun-milan"]
            },
            description: "Computes 36 Gunas Ashta Koota (Varna, Vashya, Tara, Yoni, Graha Maitri, Gana, Bhakoot, Nadi) and Manglik Dosha compatibility, and saves calculation into MongoDB."
          },
          response: []
        },
        {
          name: "Matchmaking (Alias)",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                person1: {
                  name: "Rahul Verma",
                  dob: "1996-04-12",
                  tob: "11:30",
                  pob: "New Delhi, India"
                },
                person2: {
                  name: "Pooja Sharma",
                  dob: "1998-08-25",
                  tob: "15:45",
                  pob: "Jaipur, India"
                }
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/matchmaking",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "matchmaking"]
            },
            description: "Alias endpoint for Ashta Koota 36 Gunas matchmaking."
          },
          response: []
        }
      ]
    },

    // ----------------------------------------------------
    // FOLDER 5: Daily Horoscopes & Category Forecasts
    // ----------------------------------------------------
    {
      name: "5. Horoscopes & Category Insights",
      item: [
        {
          name: "Daily Transit Horoscope (Astrology Mount)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/horoscope/daily?zodiac=Sagittarius",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "horoscope", "daily"],
              query: [
                { key: "zodiac", value: "Sagittarius", description: "Aries, Taurus, Gemini, Cancer, Leo, Virgo, Libra, Scorpio, Sagittarius, Capricorn, Aquarius, Pisces" }
              ]
            },
            description: "Computes live Swiss Ephemeris Gochar transit prediction for the selected Zodiac sign."
          },
          response: []
        },
        {
          name: "Daily Transit Horoscope (Direct Mount)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/horoscope/daily?sign=Libra&dob=1998-10-14&tob=10:15",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "horoscope", "daily"],
              query: [
                { key: "sign", value: "Libra" },
                { key: "dob", value: "1998-10-14" },
                { key: "tob", value: "10:15" }
              ]
            },
            description: "Direct mount daily horoscope endpoint powered by Swiss Ephemeris and saved to MongoDB Compass."
          },
          response: []
        },
        {
          name: "Category Insight: Love & Relationships",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/category/love?sign=Sagittarius&dob=2001-12-06&tob=14:30",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "category", "love"],
              query: [
                { key: "sign", value: "Sagittarius" },
                { key: "dob", value: "2001-12-06" },
                { key: "tob", value: "14:30" }
              ]
            },
            description: "Calculates live Venus and Moon transit aspects for love and relationship forecasts."
          },
          response: []
        },
        {
          name: "Category Insight: Career & Roadmap",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/category/career?sign=Sagittarius&dob=2001-12-06&tob=14:30",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "category", "career"],
              query: [
                { key: "sign", value: "Sagittarius" },
                { key: "dob", value: "2001-12-06" },
                { key: "tob", value: "14:30" }
              ]
            },
            description: "Calculates Sun and Saturn transit aspects for executive authority and career roadmap."
          },
          response: []
        },
        {
          name: "Category Insight: Money & Wealth",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/category/money?sign=Sagittarius&dob=2001-12-06&tob=14:30",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "category", "money"],
              query: [
                { key: "sign", value: "Sagittarius" },
                { key: "dob", value: "2001-12-06" },
                { key: "tob", value: "14:30" }
              ]
            },
            description: "Calculates Jupiter and Mercury transit aspects for capital accumulation and asset security."
          },
          response: []
        },
        {
          name: "Category Insight: Health & Vitality",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/category/health?sign=Sagittarius&dob=2001-12-06&tob=14:30",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "category", "health"],
              query: [
                { key: "sign", value: "Sagittarius" },
                { key: "dob", value: "2001-12-06" },
                { key: "tob", value: "14:30" }
              ]
            },
            description: "Calculates Sun and Mars vitality metrics for metabolic stamina and Ayurveda alignment."
          },
          response: []
        },
        {
          name: "Category Insight: Vastu Directional Guidance",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/category/vastu?sign=Sagittarius&dob=2001-12-06&tob=14:30",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "category", "vastu"],
              query: [
                { key: "sign", value: "Sagittarius" },
                { key: "dob", value: "2001-12-06" },
                { key: "tob", value: "14:30" }
              ]
            },
            description: "Calculates North-East (Ishan) Prana flow and desk facing directions based on birth Lagna."
          },
          response: []
        },
        {
          name: "Category Insight: Past Life Karma",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/category/past-life?sign=Sagittarius&dob=2001-12-06&tob=14:30",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "category", "past-life"],
              query: [
                { key: "sign", value: "Sagittarius" },
                { key: "dob", value: "2001-12-06" },
                { key: "tob", value: "14:30" }
              ]
            },
            description: "Calculates Rahu-Ketu karmic axis and soul growth lessons."
          },
          response: []
        },
        {
          name: "Category Insight: Life Overview & Lagna Matrix",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/category/life-overview?sign=Sagittarius&dob=2001-12-06&tob=14:30",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "category", "life-overview"],
              query: [
                { key: "sign", value: "Sagittarius" },
                { key: "dob", value: "2001-12-06" },
                { key: "tob", value: "14:30" }
              ]
            },
            description: "Vedic Life Overview combining D1 Lagna matrix with live sky transits."
          },
          response: []
        },
        {
          name: "Category Insight: Numerology & Lo Shu Grid",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/category/numerology?sign=Sagittarius&dob=2001-12-06&tob=14:30",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "category", "numerology"],
              query: [
                { key: "sign", value: "Sagittarius" },
                { key: "dob", value: "2001-12-06" },
                { key: "tob", value: "14:30" }
              ]
            },
            description: "Computes Driver Number, Conductor Life Path, Universal Day vibration, and Lo Shu Yantra guidance."
          },
          response: []
        },
        {
          name: "Category Insight: Yearly Multi-Year Forecast",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/category/yearly?sign=Sagittarius&dob=2001-12-06&tob=14:30",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "category", "yearly"],
              query: [
                { key: "sign", value: "Sagittarius" },
                { key: "dob", value: "2001-12-06" },
                { key: "tob", value: "14:30" }
              ]
            },
            description: "Multi-year transit forecast tracking Jupiter and Saturn trajectory over 3 years."
          },
          response: []
        },
        {
          name: "Category Insight: Remedies & Upay",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/category/remedies?sign=Sagittarius&dob=2001-12-06&tob=14:30",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "category", "remedies"],
              query: [
                { key: "sign", value: "Sagittarius" },
                { key: "dob", value: "2001-12-06" },
                { key: "tob", value: "14:30" }
              ]
            },
            description: "Personalized Vedic planetary remedies based on today's Moon nakshatra and transits."
          },
          response: []
        },
        {
          name: "Astrology Category Route (/astrology/category/:categoryName)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/category/:categoryName",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "category", ":categoryName"],
              variable: [
                {
                  key: "categoryName",
                  value: "love",
                  description: "love, career, money, health, vastu, past-life, life-overview, numerology, yearly, remedies"
                }
              ]
            },
            description: "Category insight mounted under /api/v1/astrology route."
          },
          response: []
        }
      ]
    },

    // ----------------------------------------------------
    // FOLDER 6: Daily Vedic Panchang
    // ----------------------------------------------------
    {
      name: "6. Daily Vedic Panchang",
      item: [
        {
          name: "Get Today's Live Panchang",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/panchang/today",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "panchang", "today"]
            },
            description: "Returns Today's live Vedic Panchang: Tithi, Nakshatra, Yoga, Karana, Rahu Kaal, Yamaghanta, Gulika Kaal, Abhijit Muhurat, Brahma Muhurta, Sunrise, Sunset, Moonrise."
          },
          response: []
        }
      ]
    },

    // ----------------------------------------------------
    // FOLDER 7: Vedic Numerology
    // ----------------------------------------------------
    {
      name: "7. Vedic Numerology",
      item: [
        {
          name: "Get Daily Numerology (GET)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/numerology/daily?name=Cosmic%20Seeker&dob=1998-10-14&gender=male",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "numerology", "daily"],
              query: [
                { key: "name", value: "Cosmic Seeker" },
                { key: "dob", value: "1998-10-14" },
                { key: "gender", value: "male" }
              ]
            },
            description: "Calculates full Vedic Numerology report including Life Path Number, Destiny Number, Soul Urge, Personality Number, and Lucky Gems."
          },
          response: []
        },
        {
          name: "Calculate Numerology (GET Query)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/numerology/calculate?name=Cosmic%20Seeker&dob=1998-10-14&gender=male",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "numerology", "calculate"],
              query: [
                { key: "name", value: "Cosmic Seeker" },
                { key: "dob", value: "1998-10-14" },
                { key: "gender", value: "male" }
              ]
            },
            description: "Calculates numerology via GET query."
          },
          response: []
        },
        {
          name: "Calculate Numerology (POST Body)",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                name: "Cosmic Seeker",
                dateOfBirth: "1998-10-14",
                gender: "male"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/numerology/calculate",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "numerology", "calculate"]
            },
            description: "Calculates numerology via POST body."
          },
          response: []
        }
      ]
    },

    // ----------------------------------------------------
    // FOLDER 8: Daily Astro-Tarot
    // ----------------------------------------------------
    {
      name: "8. Daily Astro-Tarot (Swiss Ephemeris Aligned)",
      item: [
        {
          name: "Check Daily Tarot Draw Status",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/tarot/daily-status?date=2026-10-15",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "tarot", "daily-status"],
              query: [
                { key: "date", value: "2026-10-15", description: "YYYY-MM-DD" }
              ]
            },
            description: "Checks whether user has drawn daily card today. If not drawn, computes 3 Swiss Ephemeris aligned candidate cards (Divinity, Destiny, Karma)."
          },
          response: []
        },
        {
          name: "Draw Daily Tarot Card",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                date: "2026-10-15",
                position: 0,
                cardId: 20
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/tarot/draw-daily",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "tarot", "draw-daily"]
            },
            description: "Selects and saves user's once-per-day Tarot draw with exact Swiss Ephemeris transit alignment and dynamic Hindi/English reading."
          },
          response: []
        }
      ]
    },

    // ----------------------------------------------------
    // FOLDER 9: Palmistry & AI Palm Reading
    // ----------------------------------------------------
    {
      name: "9. Palmistry & AI Palm Reading",
      item: [
        {
          name: "Scan Palm via Gemini AI & Swiss Ephemeris",
          request: {
            auth: { type: "noauth" },
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                imageBase64: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP...",
                handType: "right",
                gender: "male",
                dob: "1998-10-14"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/palm/scan",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "palm", "scan"]
            },
            description: "Scans and analyzes palm image using Gemini Vision AI and Swiss Ephemeris astrological correlations (Heart line, Head line, Life line, Fate line, Mounts)."
          },
          response: []
        },
        {
          name: "Scan Palm (Astrology Mount Alias)",
          request: {
            auth: { type: "noauth" },
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                imageBase64: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP...",
                handType: "right",
                gender: "male",
                dob: "1998-10-14"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/astrology/palm-reading",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "astrology", "palm-reading"]
            },
            description: "Alias endpoint mounted under /api/v1/astrology/palm-reading."
          },
          response: []
        }
      ]
    },

    // ----------------------------------------------------
    // FOLDER 10: Location & Geocoding Search
    // ----------------------------------------------------
    {
      name: "10. Location & Geocoding Search",
      item: [
        {
          name: "Search Location via OpenStreetMap",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/location/search?q=Bhilwara&limit=10",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "location", "search"],
              query: [
                { key: "q", value: "Bhilwara", description: "City or place name query" },
                { key: "limit", value: "10", description: "Maximum number of results" }
              ]
            },
            description: "Searches global cities and coordinates using OpenStreetMap Nominatim for precise astrological latitude and longitude."
          },
          response: []
        }
      ]
    },

    // ----------------------------------------------------
    // FOLDER 11: Questions & Astrologer AI
    // ----------------------------------------------------
    {
      name: "11. Questions & Astrologer AI",
      item: [
        {
          name: "Ask Astrologer a Question",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                questionText: "When is the most auspicious planetary transit for my career promotion or job switch?",
                category: "Career & Profession"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/questions/ask",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "questions", "ask"]
            },
            description: "Submits a user question and triggers instant Vedic AI Astrologer analysis based on user's birth Kundli and transits."
          },
          response: []
        },
        {
          name: "Get My Submitted Questions",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/questions/my-questions",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "questions", "my-questions"]
            },
            description: "Fetches user question history with astrologer answers and status."
          },
          response: []
        }
      ]
    },

    // ----------------------------------------------------
    // FOLDER 12: Pricing & VIP Membership
    // ----------------------------------------------------
    {
      name: "12. Pricing & VIP Membership",
      item: [
        {
          name: "Get VIP Pass Plans (Public)",
          request: {
            auth: { type: "noauth" },
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/pricing/plans",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "pricing", "plans"]
            },
            description: "Fetches active VIP membership packages (Monthly and Yearly cosmic passes)."
          },
          response: []
        },
        {
          name: "Get Plan by Key (Public)",
          request: {
            auth: { type: "noauth" },
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/pricing/plans/:key",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "pricing", "plans", ":key"],
              variable: [
                {
                  key: "key",
                  value: "vip_monthly",
                  description: "Unique plan key (e.g. vip_monthly, vip_yearly)"
                }
              ]
            },
            description: "Fetches details of a specific membership plan by its unique key."
          },
          response: []
        },
        {
          name: "Purchase Plan / Create Order",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                planKey: "vip_monthly",
                paymentMethod: "razorpay",
                notes: "Initial VIP subscription order"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/pricing/purchase",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "pricing", "purchase"]
            },
            description: "Creates a pending purchase order for the chosen pricing plan."
          },
          response: []
        },
        {
          name: "Verify Order Payment",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                paymentGatewayPaymentId: "pay_test_123456",
                paymentGatewayOrderId: "order_test_123456",
                paymentSignature: "signature_test_hash"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/pricing/orders/:orderId/verify",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "pricing", "orders", ":orderId", "verify"],
              variable: [
                {
                  key: "orderId",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the pending Order"
                }
              ]
            },
            description: "Verifies the gateway payment confirmation and activates user VIP membership status."
          },
          response: []
        },
        {
          name: "Get My Orders History",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/pricing/my-orders",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "pricing", "my-orders"]
            },
            description: "Fetches user payment and order history with status and invoice records."
          },
          response: []
        },
        {
          name: "Get My Subscription Status",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/pricing/my-subscription",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "pricing", "my-subscription"]
            },
            description: "Fetches current user's VIP subscription status, quota, and validity."
          },
          response: []
        }
      ]
    },

    // ----------------------------------------------------
    // FOLDER 13: General Reports Archive
    // ----------------------------------------------------
    {
      name: "13. General Reports Archive",
      item: [
        {
          name: "Get All Reports List",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/reports",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "reports"]
            },
            description: "Fetches all general seeded and generated Vedic reports."
          },
          response: []
        },
        {
          name: "Get Report by ID",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/reports/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "reports", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the report"
                }
              ]
            },
            description: "Retrieves single report details by its MongoDB _id."
          },
          response: []
        }
      ]
    },

    // ----------------------------------------------------
    // FOLDER 14: User Activity & Session Tracking
    // ----------------------------------------------------
    {
      name: "14. User Activity & Session Tracking",
      item: [
        {
          name: "Track Page Activity",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                page: "/kundli",
                action: "view",
                sessionId: "sess_1729000000_abc123",
                dwellTimeMs: 15400,
                metadata: {
                  tab: "charts",
                  selectedChart: "D9"
                },
                deviceInfo: {
                  platform: "web",
                  appVersion: "1.0.0",
                  osVersion: "Windows 11",
                  model: "Chrome"
                }
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/activity/track",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "activity", "track"]
            },
            description: "Tracks individual user actions, page navigation, and dwell time in real time."
          },
          response: []
        },
        {
          name: "End User Session",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                sessionId: "sess_1729000000_abc123"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/activity/session-end",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "activity", "session-end"]
            },
            description: "Closes an active user session upon logout or app exit, calculating session duration and total pages visited."
          },
          response: []
        },
        {
          name: "Batch Track Activity Events",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                events: [
                  {
                    page: "/panchang",
                    action: "view",
                    dwellTimeMs: 8000,
                    timestamp: "2026-10-19T10:00:00.000Z"
                  },
                  {
                    page: "/horoscope",
                    action: "click",
                    metadata: { sign: "Leo" },
                    dwellTimeMs: 12000,
                    timestamp: "2026-10-19T10:01:20.000Z"
                  }
                ]
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/activity/batch",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "activity", "batch"]
            },
            description: "Bulk uploads cached activity events from mobile or web apps (offline-first sync up to 100 events)."
          },
          response: []
        }
      ]
    },

    // ====================================================
    // ADMIN MODULES (Uses {{adminToken}})
    // ====================================================

    // ----------------------------------------------------
    // FOLDER 15: Admin Authentication & Management
    // ----------------------------------------------------
    {
      name: "15. Admin Authentication & Management",
      auth: {
        type: "bearer",
        bearer: [
          { key: "token", value: "{{adminToken}}", type: "string" }
        ]
      },
      item: [
        {
          name: "Admin Login",
          event: [
            {
              listen: "test",
              script: {
                exec: [
                  "if (pm.response.code === 200) {",
                  "    var json = pm.response.json();",
                  "    if (json.data && json.data.token) {",
                  "        pm.collectionVariables.set('adminToken', json.data.token);",
                  "        console.log('Admin token successfully captured and saved in collection variable {{adminToken}}!');",
                  "    }",
                  "}"
                ],
                type: "text/javascript"
              }
            }
          ],
          request: {
            auth: { type: "noauth" },
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                email: "admin@yumantra.com",
                password: "AdminPassword123"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/admin/auth/login",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "auth", "login"]
            },
            description: "Authenticates admin user and captures admin JWT into {{adminToken}} variable."
          },
          response: []
        },
        {
          name: "Get Current Admin Profile (Me)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/auth/me",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "auth", "me"]
            },
            description: "Returns currently authenticated admin profile and permissions."
          },
          response: []
        },
        {
          name: "Change Admin Password",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                currentPassword: "AdminPassword123",
                newPassword: "NewAdminPassword456!"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/admin/auth/change-password",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "auth", "change-password"]
            },
            description: "Updates authenticated admin's password."
          },
          response: []
        },
        {
          name: "Create Admin (Superadmin)",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                name: "Operations Admin",
                email: "ops@yumantra.com",
                password: "SecureOpsPassword123",
                role: "admin",
                permissions: {
                  canManageUsers: true,
                  canManageReports: true,
                  canManageContent: true,
                  canViewAnalytics: true,
                  canManagePricing: false
                }
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/admin/auth/create",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "auth", "create"]
            },
            description: "Creates a new admin account with granular role permissions (Superadmin only)."
          },
          response: []
        },
        {
          name: "List All Admins (Superadmin)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/auth/list",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "auth", "list"]
            },
            description: "Lists all admin accounts in the platform (Superadmin only)."
          },
          response: []
        },
        {
          name: "Update Admin (Superadmin)",
          request: {
            method: "PUT",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                name: "Lead Operations Admin",
                role: "admin",
                isActive: true,
                permissions: {
                  canManageUsers: true,
                  canManageReports: true,
                  canManageContent: true,
                  canViewAnalytics: true,
                  canManagePricing: true
                }
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/admin/auth/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "auth", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Admin"
                }
              ]
            },
            description: "Updates an admin's role, permissions, or active state (Superadmin only)."
          },
          response: []
        },
        {
          name: "Delete Admin (Superadmin)",
          request: {
            method: "DELETE",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/auth/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "auth", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Admin to remove"
                }
              ]
            },
            description: "Deletes an admin account (Superadmin only)."
          },
          response: []
        }
      ]
    },

    // ----------------------------------------------------
    // FOLDER 16: Admin User Management
    // ----------------------------------------------------
    {
      name: "16. Admin User Management",
      auth: {
        type: "bearer",
        bearer: [
          { key: "token", value: "{{adminToken}}", type: "string" }
        ]
      },
      item: [
        {
          name: "Get User Statistics",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/users/stats",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "users", "stats"]
            },
            description: "Fetches aggregate user statistics: total registered users, VIP counts, signups today/this week."
          },
          response: []
        },
        {
          name: "Export Users to CSV",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/users/export/csv",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "users", "export", "csv"]
            },
            description: "Exports all registered users into downloadable CSV format."
          },
          response: []
        },
        {
          name: "List Users (Paginated & Filterable)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/users?page=1&limit=20&search=Seeker&sortBy=createdAt&sortOrder=desc",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "users"],
              query: [
                { key: "page", value: "1" },
                { key: "limit", value: "20" },
                { key: "search", value: "Seeker", description: "Search by name, email, astroId, placeOfBirth" },
                { key: "gender", value: "male", disabled: true },
                { key: "isVip", value: "true", disabled: true },
                { key: "sortBy", value: "createdAt" },
                { key: "sortOrder", value: "desc" }
              ]
            },
            description: "Lists all users with full-text search, VIP filtering, and pagination."
          },
          response: []
        },
        {
          name: "Get User Detail by ID",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/users/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "users", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the user"
                }
              ]
            },
            description: "Fetches deep user profile details including astrological metrics and timestamps."
          },
          response: []
        },
        {
          name: "Get User Saved Charts",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/users/:id/saved-charts",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "users", ":id", "saved-charts"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the user"
                }
              ]
            },
            description: "Fetches all saved friend & family charts of a specific user."
          },
          response: []
        },
        {
          name: "Get User Vedic Reports",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/users/:id/vedic-reports",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "users", ":id", "vedic-reports"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the user"
                }
              ]
            },
            description: "Fetches all full 25-module Vedic Reports generated for a specific user."
          },
          response: []
        },
        {
          name: "Get User Questions",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/users/:id/questions",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "users", ":id", "questions"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the user"
                }
              ]
            },
            description: "Fetches all astrologer questions submitted by a specific user."
          },
          response: []
        },
        {
          name: "Update User",
          request: {
            method: "PUT",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                name: "Updated Cosmic Seeker",
                gender: "male",
                dateOfBirth: "1998-10-14",
                timeOfBirth: "10:15",
                placeOfBirth: "New Delhi, India",
                isVip: true
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/admin/users/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "users", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the user"
                }
              ]
            },
            description: "Updates user demographic and birth information."
          },
          response: []
        },
        {
          name: "Toggle User VIP Status",
          request: {
            method: "PUT",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/users/:id/vip",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "users", ":id", "vip"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the user"
                }
              ]
            },
            description: "Flips user VIP status between true and false."
          },
          response: []
        },
        {
          name: "Delete User",
          request: {
            method: "DELETE",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/users/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "users", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the user"
                }
              ]
            },
            description: "Removes user and associated data from the system."
          },
          response: []
        }
      ]
    },

    // ----------------------------------------------------
    // FOLDER 17: Admin Reports Management
    // ----------------------------------------------------
    {
      name: "17. Admin Reports Management",
      auth: {
        type: "bearer",
        bearer: [
          { key: "token", value: "{{adminToken}}", type: "string" }
        ]
      },
      item: [
        {
          name: "Get Report Analytics & Stats",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/reports/stats",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "reports", "stats"]
            },
            description: "Fetches overview metrics of total reports generated, popular rashis, and generation velocity."
          },
          response: []
        },
        {
          name: "List Vedic Reports (Paginated)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/reports/vedic?page=1&limit=20&search=&sortBy=createdAt&sortOrder=desc",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "reports", "vedic"],
              query: [
                { key: "page", value: "1" },
                { key: "limit", value: "20" },
                { key: "search", value: "" },
                { key: "sortBy", value: "createdAt" },
                { key: "sortOrder", value: "desc" }
              ]
            },
            description: "Lists all 25-module Vedic Reports generated in MongoDB with filtering and search."
          },
          response: []
        },
        {
          name: "Admin Generate Vedic Report",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                personName: "Admin Test Seeker",
                gender: "male",
                dateOfBirth: "1995-10-15",
                timeOfBirth: "16:30",
                placeOfBirth: "Bhilwara, Rajasthan, India",
                latitude: 25.3478,
                longitude: 74.6393
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/admin/reports/vedic/generate",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "reports", "vedic", "generate"]
            },
            description: "Generates a full 25-module Vedic Report directly via admin panel and stores in MongoDB."
          },
          response: []
        },
        {
          name: "Bulk Delete Vedic Reports",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                ids: [
                  "6650a1b2c3d4e5f6a7b8c9d0",
                  "6650a1b2c3d4e5f6a7b8c9d1"
                ]
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/admin/reports/vedic/bulk-delete",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "reports", "vedic", "bulk-delete"]
            },
            description: "Bulk removes multiple Vedic reports by IDs."
          },
          response: []
        },
        {
          name: "Get Vedic Report Detail by ID",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/reports/vedic/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "reports", "vedic", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Vedic Report"
                }
              ]
            },
            description: "Retrieves complete report payload including all 25 modules and calculated charts."
          },
          response: []
        },
        {
          name: "Get Vedic Report Summary",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/reports/vedic/:id/summary",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "reports", "vedic", ":id", "summary"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Vedic Report"
                }
              ]
            },
            description: "Lightweight summary of a Vedic report without heavy astrological matrix data."
          },
          response: []
        },
        {
          name: "Update Vedic Report",
          request: {
            method: "PUT",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                personName: "Updated Seeker Name",
                gender: "male",
                dateOfBirth: "1995-10-15",
                timeOfBirth: "16:30",
                placeOfBirth: "Bhilwara, Rajasthan, India",
                latitude: 25.3478,
                longitude: 74.6393
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/admin/reports/vedic/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "reports", "vedic", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Vedic Report"
                }
              ]
            },
            description: "Updates report demographic metadata."
          },
          response: []
        },
        {
          name: "Regenerate Vedic Report",
          request: {
            method: "POST",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/reports/vedic/:id/regenerate",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "reports", "vedic", ":id", "regenerate"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Vedic Report"
                }
              ]
            },
            description: "Re-computes all 25 Swiss Ephemeris modules from stored birth coordinates."
          },
          response: []
        },
        {
          name: "Delete Vedic Report",
          request: {
            method: "DELETE",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/reports/vedic/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "reports", "vedic", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Vedic Report"
                }
              ]
            },
            description: "Deletes a specific Vedic report from MongoDB."
          },
          response: []
        },
        {
          name: "List Generic Reports (Legacy)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/reports/generic?page=1&limit=20",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "reports", "generic"],
              query: [
                { key: "page", value: "1" },
                { key: "limit", value: "20" }
              ]
            },
            description: "Lists generic reports stored in the legacy Report collection."
          },
          response: []
        },
        {
          name: "Create Generic Report",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                title: "Vedic Wealth Forecast 2026",
                category: "money",
                description: "Annual cosmic financial forecast",
                content: "Detailed astrological insight into Jupiter 2nd house transits..."
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/admin/reports/generic",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "reports", "generic"]
            },
            description: "Creates a new generic report entry."
          },
          response: []
        },
        {
          name: "Get Generic Report by ID",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/reports/generic/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "reports", "generic", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Generic Report"
                }
              ]
            },
            description: "Fetches single generic report details."
          },
          response: []
        },
        {
          name: "Update Generic Report",
          request: {
            method: "PUT",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                title: "Updated Vedic Wealth Forecast 2026",
                description: "Updated financial forecast description"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/admin/reports/generic/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "reports", "generic", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Generic Report"
                }
              ]
            },
            description: "Updates generic report fields."
          },
          response: []
        },
        {
          name: "Delete Generic Report",
          request: {
            method: "DELETE",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/reports/generic/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "reports", "generic", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Generic Report to delete"
                }
              ]
            },
            description: "Removes a generic report from the database."
          },
          response: []
        }
      ]
    },

    // ----------------------------------------------------
    // FOLDER 18: Admin CMS & Content Management
    // ----------------------------------------------------
    {
      name: "18. Admin CMS & Content Management",
      auth: {
        type: "bearer",
        bearer: [
          { key: "token", value: "{{adminToken}}", type: "string" }
        ]
      },
      item: [
        {
          name: "Get Content Statistics",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/content/stats",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "content", "stats"]
            },
            description: "Fetches count of content blocks by category and active statuses."
          },
          response: []
        },
        {
          name: "Get Content by Key",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/content/by-key/:key",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "content", "by-key", ":key"],
              variable: [
                {
                  key: "key",
                  value: "horoscope_intro_sagittarius",
                  description: "Unique slug / key for the content block"
                }
              ]
            },
            description: "Retrieves a specific content block by unique key slug."
          },
          response: []
        },
        {
          name: "Bulk Update Content Blocks",
          request: {
            method: "PUT",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                updates: [
                  {
                    id: "6650a1b2c3d4e5f6a7b8c9d0",
                    content: "Updated cosmic body text 1"
                  },
                  {
                    id: "6650a1b2c3d4e5f6a7b8c9d1",
                    content: "Updated cosmic body text 2"
                  }
                ]
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/admin/content/bulk-update",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "content", "bulk-update"]
            },
            description: "Updates multiple content blocks in a single transaction."
          },
          response: []
        },
        {
          name: "List Content Blocks (Paginated)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/content?page=1&limit=30&category=horoscope",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "content"],
              query: [
                { key: "page", value: "1" },
                { key: "limit", value: "30" },
                { key: "category", value: "horoscope" },
                { key: "search", value: "", disabled: true },
                { key: "isActive", value: "true", disabled: true }
              ]
            },
            description: "Lists CMS content blocks with category and label filters."
          },
          response: []
        },
        {
          name: "Create Content Block",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                key: "horoscope_aries_greeting",
                category: "horoscope",
                subCategory: "daily",
                label: "Aries Daily Intro",
                content: "Welcome Aries! Mars shines energetic light upon your endeavours today.",
                isActive: true
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/admin/content",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "content"]
            },
            description: "Creates a new dynamic CMS content block."
          },
          response: []
        },
        {
          name: "Get Content Block by ID",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/content/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "content", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Content Block"
                }
              ]
            },
            description: "Retrieves complete content block details."
          },
          response: []
        },
        {
          name: "Update Content Block",
          request: {
            method: "PUT",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                content: "Updated planetary guidance text for Aries...",
                label: "Aries Daily Intro Revised",
                changeNote: "Refined tone for Vedic clarity"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/admin/content/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "content", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Content Block"
                }
              ]
            },
            description: "Updates content block with automatic history snapshot."
          },
          response: []
        },
        {
          name: "Toggle Content Active State",
          request: {
            method: "PUT",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/content/:id/toggle-active",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "content", ":id", "toggle-active"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Content Block"
                }
              ]
            },
            description: "Toggles content active status (publish / unpublish)."
          },
          response: []
        },
        {
          name: "Get Content Revision History",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/content/:id/history",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "content", ":id", "history"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Content Block"
                }
              ]
            },
            description: "Returns last 5 revisions and edit audit logs of a content block."
          },
          response: []
        },
        {
          name: "Delete Content Block",
          request: {
            method: "DELETE",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/content/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "content", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Content Block to delete"
                }
              ]
            },
            description: "Deletes a content block permanently."
          },
          response: []
        }
      ]
    },

    // ----------------------------------------------------
    // FOLDER 19: Admin Analytics & Activity Streams
    // ----------------------------------------------------
    {
      name: "19. Admin Analytics & Activity Streams",
      auth: {
        type: "bearer",
        bearer: [
          { key: "token", value: "{{adminToken}}", type: "string" }
        ]
      },
      item: [
        {
          name: "Analytics Dashboard (KPIs)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/analytics/dashboard",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "analytics", "dashboard"]
            },
            description: "High-level overview of daily active users (DAU), weekly (WAU), monthly (MAU), sessions, and top 5 pages."
          },
          response: []
        },
        {
          name: "Page Visit Statistics",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/analytics/page-stats?days=7",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "analytics", "page-stats"],
              query: [
                { key: "days", value: "7" }
              ]
            },
            description: "Breakdown of pageviews and average dwell time per route across the platform."
          },
          response: []
        },
        {
          name: "User Retention Stats",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/analytics/retention",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "analytics", "retention"]
            },
            description: "Retention counts over 1d, 7d, 14d, 30d, 60d, and 90d periods."
          },
          response: []
        },
        {
          name: "Inactive Users List",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/analytics/inactive-users?daysInactive=30&page=1&limit=50",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "analytics", "inactive-users"],
              query: [
                { key: "daysInactive", value: "30" },
                { key: "page", value: "1" },
                { key: "limit", value: "50" }
              ]
            },
            description: "Lists dormant users who have not visited the platform in X days with their drop-off pages."
          },
          response: []
        },
        {
          name: "Never Used Users List",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/analytics/never-used-users?page=1&limit=50",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "analytics", "never-used-users"],
              query: [
                { key: "page", value: "1" },
                { key: "limit", value: "50" }
              ]
            },
            description: "Lists registered users who never initiated any activity or session."
          },
          response: []
        },
        {
          name: "User Activity Stream",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/analytics/user/:userId/activity?page=1&limit=50",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "analytics", "user", ":userId", "activity"],
              query: [
                { key: "page", value: "1" },
                { key: "limit", value: "50" },
                { key: "action", value: "view", disabled: true }
              ],
              variable: [
                {
                  key: "userId",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the user"
                }
              ]
            },
            description: "Chronological event timeline for a specific user."
          },
          response: []
        },
        {
          name: "User Analytics Overview",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/analytics/user/:userId/overview",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "analytics", "user", ":userId", "overview"],
              variable: [
                {
                  key: "userId",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the user"
                }
              ]
            },
            description: "High-level summary of a specific user: total sessions, total duration, most visited pages, and drop-off page."
          },
          response: []
        },
        {
          name: "User Sessions List",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/analytics/user/:userId/sessions?page=1&limit=20",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "analytics", "user", ":userId", "sessions"],
              query: [
                { key: "page", value: "1" },
                { key: "limit", value: "20" }
              ],
              variable: [
                {
                  key: "userId",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the user"
                }
              ]
            },
            description: "Lists all historical sessions of a specific user with entry/exit pages and device telemetry."
          },
          response: []
        },
        {
          name: "User Session Detail",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/analytics/user/:userId/session/:sessionId",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "analytics", "user", ":userId", "session", ":sessionId"],
              variable: [
                {
                  key: "userId",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the user"
                },
                {
                  key: "sessionId",
                  value: "sess_1729000000_abc123",
                  description: "Unique string session ID"
                }
              ]
            },
            description: "Detailed session view with all sequential events executed in that single session."
          },
          response: []
        }
      ]
    },

    // ----------------------------------------------------
    // FOLDER 20: Admin Advanced Analytics & Cohorts
    // ----------------------------------------------------
    {
      name: "20. Admin Advanced Analytics & Cohorts",
      auth: {
        type: "bearer",
        bearer: [
          { key: "token", value: "{{adminToken}}", type: "string" }
        ]
      },
      item: [
        {
          name: "Master 360 Analytics Dashboard",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/analytics/master-dashboard?period=30d",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "analytics", "master-dashboard"],
              query: [
                { key: "period", value: "30d", description: "1d, 7d, 14d, 30d, 60d, 90d, 180d" }
              ]
            },
            description: "Single-call executive analytics view: KPIs, charts, platform distribution, top features, and trends."
          },
          response: []
        },
        {
          name: "User Journey Flow",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/analytics/user-flow",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "analytics", "user-flow"]
            },
            description: "Visualizes common user navigation flows, entry paths, step transitions, and drop-off rates."
          },
          response: []
        },
        {
          name: "Retention Cohorts Table",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/analytics/cohorts",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "analytics", "cohorts"]
            },
            description: "Calculates weekly and monthly signup cohort retention matrices."
          },
          response: []
        },
        {
          name: "Page Analytics Deep Dive",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/analytics/page/:pageName?days=30",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "analytics", "page", ":pageName"],
              query: [
                { key: "days", value: "30" }
              ],
              variable: [
                {
                  key: "pageName",
                  value: "kundli",
                  description: "Slug of page (e.g. kundli, panchang, horoscope)"
                }
              ]
            },
            description: "Deep dive metrics for a single screen or page: views, unique users, bounce rate, dwell time."
          },
          response: []
        },
        {
          name: "Export Analytics Data",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/analytics/export?period=30d",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "analytics", "export"],
              query: [
                { key: "period", value: "30d" }
              ]
            },
            description: "Exports daily computed snapshot metrics."
          },
          response: []
        },
        {
          name: "Trigger Daily Snapshot Calculation",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                backfillDays: 7
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/admin/analytics/compute-snapshot",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "analytics", "compute-snapshot"]
            },
            description: "Manually triggers or backfills analytics aggregation snapshot calculation for specified days."
          },
          response: []
        }
      ]
    },

    // ----------------------------------------------------
    // FOLDER 21: Admin Pricing & Order Management
    // ----------------------------------------------------
    {
      name: "21. Admin Pricing & Order Management",
      auth: {
        type: "bearer",
        bearer: [
          { key: "token", value: "{{adminToken}}", type: "string" }
        ]
      },
      item: [
        {
          name: "Revenue & Financial Dashboard",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/pricing/revenue",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "pricing", "revenue"]
            },
            description: "Provides financial metrics: total revenue, completed orders, active subscribers, and monthly recurring revenue (MRR)."
          },
          response: []
        },
        {
          name: "Seed Default Pricing Plans",
          request: {
            method: "POST",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/pricing/seed-plans",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "pricing", "seed-plans"]
            },
            description: "Seeds or resets default VIP Monthly and Yearly membership plans."
          },
          response: []
        },
        {
          name: "List All Membership Plans",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/pricing/plans",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "pricing", "plans"]
            },
            description: "Lists all active and inactive pricing packages."
          },
          response: []
        },
        {
          name: "Create New Plan",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                key: "vip_lifetime",
                title: "Cosmic Lifetime VIP Pass",
                subtitle: "Unlimited Vedic Astrology For Life",
                price: 9999,
                originalPrice: 19999,
                planType: "lifetime",
                features: [
                  "Lifetime 25-module reports",
                  "Unlimited Kundli matching",
                  "Unlimited Astrologer Q&A",
                  "Exclusive palmistry reads"
                ],
                badge: "LIFETIME VALUE",
                badgeColor: "#FFD700",
                displayOrder: 3,
                isActive: true,
                isPopular: false
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/admin/pricing/plans",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "pricing", "plans"]
            },
            description: "Creates a new subscription or one-time payment plan."
          },
          response: []
        },
        {
          name: "Reorder Plans",
          request: {
            method: "PUT",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                orders: [
                  { id: "6650a1b2c3d4e5f6a7b8c9d0", displayOrder: 1 },
                  { id: "6650a1b2c3d4e5f6a7b8c9d1", displayOrder: 2 }
                ]
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/admin/pricing/plans/reorder",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "pricing", "plans", "reorder"]
            },
            description: "Updates display ordering sequence for public plan cards."
          },
          response: []
        },
        {
          name: "Get Plan by ID",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/pricing/plans/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "pricing", "plans", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Plan"
                }
              ]
            },
            description: "Retrieves single plan details."
          },
          response: []
        },
        {
          name: "Update Plan",
          request: {
            method: "PUT",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                price: 8999,
                badge: "LIMITED OFFER"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/admin/pricing/plans/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "pricing", "plans", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Plan"
                }
              ]
            },
            description: "Updates plan pricing, title, or features."
          },
          response: []
        },
        {
          name: "Toggle Plan Active",
          request: {
            method: "PUT",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/pricing/plans/:id/toggle",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "pricing", "plans", ":id", "toggle"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Plan"
                }
              ]
            },
            description: "Toggles active status of a plan on the user store."
          },
          response: []
        },
        {
          name: "Delete Plan",
          request: {
            method: "DELETE",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/pricing/plans/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "pricing", "plans", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Plan to remove"
                }
              ]
            },
            description: "Removes a plan (only allowed if no active orders reference it)."
          },
          response: []
        },
        {
          name: "List All Customer Orders",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/pricing/orders?page=1&limit=20&paymentStatus=paid",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "pricing", "orders"],
              query: [
                { key: "page", value: "1" },
                { key: "limit", value: "20" },
                { key: "paymentStatus", value: "paid" },
                { key: "search", value: "", disabled: true }
              ]
            },
            description: "Lists customer orders with status filters and customer details."
          },
          response: []
        },
        {
          name: "Get Order Details by ID",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/pricing/orders/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "pricing", "orders", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Order"
                }
              ]
            },
            description: "Fetches complete order breakdown including gateway transaction IDs."
          },
          response: []
        },
        {
          name: "Update Order Status",
          request: {
            method: "PUT",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                paymentStatus: "paid",
                status: "completed",
                adminNotes: "Manually marked paid via direct bank transfer"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/admin/pricing/orders/:id/status",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "pricing", "orders", ":id", "status"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Order"
                }
              ]
            },
            description: "Manually updates payment/fulfillment status of an order."
          },
          response: []
        }
      ]
    },

    // ----------------------------------------------------
    // FOLDER 22: Admin Tarot Management
    // ----------------------------------------------------
    {
      name: "22. Admin Tarot Management",
      auth: {
        type: "bearer",
        bearer: [
          { key: "token", value: "{{adminToken}}", type: "string" }
        ]
      },
      item: [
        {
          name: "Get Tarot Analytics",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/tarot/analytics",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "tarot", "analytics"]
            },
            description: "Returns statistics on total tarot draws, most drawn cards, and daily draw engagement."
          },
          response: []
        },
        {
          name: "Bulk Toggle Tarot Cards",
          request: {
            method: "PUT",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                isActive: true,
                arcana: "Major"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/admin/tarot/cards/bulk-toggle",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "tarot", "cards", "bulk-toggle"]
            },
            description: "Enables or disables cards in bulk based on Arcana filter."
          },
          response: []
        },
        {
          name: "List All 78 Tarot Cards",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/tarot/cards",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "tarot", "cards"]
            },
            description: "Lists all 78 Tarot deck cards with Swiss Ephemeris transit mappings and interpretations."
          },
          response: []
        },
        {
          name: "Get Tarot Card by ID",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/tarot/cards/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "tarot", "cards", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Tarot Card"
                }
              ]
            },
            description: "Fetches card details including upright/reversed meanings and Hindi translations."
          },
          response: []
        },
        {
          name: "Update Tarot Card",
          request: {
            method: "PUT",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                name: "The Fool",
                hindiName: "मूर्ख (The Fool)",
                uprightMeaning: "New beginnings, optimism, spontaneity, freedom.",
                reversedMeaning: "Recklessness, risk-taking, hesitation."
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/admin/tarot/cards/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "tarot", "cards", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Tarot Card"
                }
              ]
            },
            description: "Edits card texts, interpretations, and astrological associations."
          },
          response: []
        },
        {
          name: "Toggle Tarot Card Active",
          request: {
            method: "PUT",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/tarot/cards/:id/toggle",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "tarot", "cards", ":id", "toggle"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Tarot Card"
                }
              ]
            },
            description: "Enables or disables a specific card from being drawn."
          },
          response: []
        },
        {
          name: "Reset Card to Default",
          request: {
            method: "POST",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/tarot/cards/:id/reset",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "tarot", "cards", ":id", "reset"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Tarot Card"
                }
              ]
            },
            description: "Restores standard seed text and astrological data for the card."
          },
          response: []
        },
        {
          name: "List User Tarot Draws",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/tarot/draws?page=1&limit=20",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "tarot", "draws"],
              query: [
                { key: "page", value: "1" },
                { key: "limit", value: "20" }
              ]
            },
            description: "Lists daily tarot draws performed by users across the system."
          },
          response: []
        },
        {
          name: "Get Tarot Draw by ID",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/tarot/draws/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "tarot", "draws", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the DailyTarotDraw record"
                }
              ]
            },
            description: "Fetches full details of a specific tarot draw including planetary transits at draw time."
          },
          response: []
        }
      ]
    },

    // ----------------------------------------------------
    // FOLDER 23: Admin Numerology Management
    // ----------------------------------------------------
    {
      name: "23. Admin Numerology Management",
      auth: {
        type: "bearer",
        bearer: [
          { key: "token", value: "{{adminToken}}", type: "string" }
        ]
      },
      item: [
        {
          name: "Get Numerology Stats",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/numerology/stats",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "numerology", "stats"]
            },
            description: "Returns count of templates per numerology category (number_planet, lo_shu_plane, etc.)."
          },
          response: []
        },
        {
          name: "Get Numerology Overview",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/numerology/overview",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "numerology", "overview"]
            },
            description: "High-level overview of numerology system template configuration."
          },
          response: []
        },
        {
          name: "List Templates by Type",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/numerology/:type",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "numerology", ":type"],
              variable: [
                {
                  key: "type",
                  value: "number_planet",
                  description: "Valid types: number_planet, compatibility, missing_number, lo_shu_plane, repetition, auspicious_day"
                }
              ]
            },
            description: "Lists numerology interpretation templates for a specific calculation type."
          },
          response: []
        },
        {
          name: "Get Template by ID",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/numerology/template/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "numerology", "template", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Numerology Template"
                }
              ]
            },
            description: "Retrieves single numerology template details."
          },
          response: []
        },
        {
          name: "Update Template",
          request: {
            method: "PUT",
            header: [
              { key: "Content-Type", value: "application/json" }
            ],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                label: "Number 1 - Sun (Surya)",
                description: "Leadership, vitality, independence and authority.",
                hindiDescription: "सूर्य ग्रह - नेतृत्व, जीवन शक्ति, स्वतंत्रता और अधिकार।"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/v1/admin/numerology/template/:id",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "numerology", "template", ":id"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Numerology Template"
                }
              ]
            },
            description: "Updates numerology interpretation text in English and Hindi."
          },
          response: []
        },
        {
          name: "Toggle Template Active",
          request: {
            method: "PUT",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/v1/admin/numerology/template/:id/toggle",
              host: ["{{baseUrl}}"],
              path: ["api", "v1", "admin", "numerology", "template", ":id", "toggle"],
              variable: [
                {
                  key: "id",
                  value: "6650a1b2c3d4e5f6a7b8c9d0",
                  description: "MongoDB ObjectID of the Numerology Template"
                }
              ]
            },
            description: "Toggles active status of a numerology interpretation template."
          },
          response: []
        }
      ]
    }
  ]
};

const outputPath = path.join(__dirname, '..', 'yumantra_api_collection.postman_collection.json');
fs.writeFileSync(outputPath, JSON.stringify(collection, null, 2), 'utf8');
console.log('Postman collection successfully generated at:', outputPath);
module.exports = collection;
