/* ==============================================================
   js/config.js — the only file you normally need to edit.
   ============================================================== */
window.WEDDING_CONFIG = {

  site: {
    title: "Sujeesh & Greeshma — Wedding",
  },

  /* ---------- The couple ---------- */
  couple: {
    groom: {
      first: "Sujeesh",
      full: "Sujeesh B",
      job: "Engineer",
      intro: "Son of Babu B & Sushama P",
      address: "Gokulam, Sarkara, Chirayinkeezhu PO",
      photo: "assets/groom.jpeg",
    },
    bride: {
      first: "Greeshma",
      full: "Greeshma Biju R",
      job: "Engineer",
      intro: "Daughter of Biju Karthikeyan & Radhika Prasannan",
      address: "Kochuveedu, Poovanpara, Alamcode PO",
      photo: "assets/bride.jpg",
    },
  },

  /* ---------- Wedding (the ceremony) ----------
     "date" is used for the countdown and the calendar file.
     It must include the timezone offset (IST = +05:30). */
  wedding: {
    date: "2027-02-10T11:40:00+05:30",
    end: "2027-02-10T12:00:00+05:30",
    dateText: "10 February 2027",
    timeText: "Between 11:40 AM – 12:00 PM",
    welcomeText: "Groom welcoming at  11:00 AM",
    city: "Njekkad, Kallambalam",
  },

  venue: {
    name: "Gardenia Convention Center",
    address: "Njekkad Junction, Kallambalam-Varkala Road, 695143",
    mapUrl: "https://maps.app.goo.gl/PRpYUNQ2rYQExDzdA",
    mapQuery: "Gardenia Convention Center, Njekkad Junction, Kallambalam-Varkala Road, 695143",
  },

  /* ---------- Families: each card has a "View family tree" button ----------
     Each generation is one row, top to bottom. "you: true" highlights the person getting married. */
  family: {
    groom: {
      title: "Groom's Family",
      photo: "assets/groom.jpeg",
      parents: "Babu B & Sushama P",
      address: "Gokulam, Sarkara, Chirayinkeezhu PO",
      tree: [
        { label: "", people: [
          { name: "Babu B", relation: "Father", photo: "assets/groom_father.jpeg" },
          { name: "Sushama P", relation: "Mother", photo: "assets/groom_mother.jpeg" },
        ]},
        { label: "Siblings", people: [
          { name: "Sujeesh B", relation: "Groom", you: true },
          { name: "Suma", relation: "Sister", photo: "assets/groom_sister.jpeg" },
        ]},
      ],
    },
    bride: {
      title: "Bride's Family",
      photo: "assets/bride.jpg",
      parents: "Biju Karthikeyan & Radhika Prasannan",
      address: "Kochuveedu, Poovanpara, Alamcode PO",
      tree: [
        { label: "", people: [
          { name: "Biju Karthikeyan", relation: "Father", photo: "assets/bride_father.jpg" },
          { name: "Radhika Prasannan", relation: "Mother", photo: "assets/bride_mom.jpeg" },
        ]},
        { label: "Siblings", people: [
          { name: "Greeshma Biju R", relation: "Bride", you: true },
          { name: "Reshma", relation: "Sister", photo: "assets/bride_sister.jpeg" },
        ]},
        { label: "", people: [
          { name: "Malha", relation: "Niece", photo: "assets/bride_niece.jpeg" },
        ]},
      ],
    },
  },

  /* ---------- Cherished moments (add more entries as you like) ---------- */
  moments: [
    { photo: "assets/moments/m_3.jpg", caption: "", date: "" },
    { photo: "assets/moments/m_1.jpeg", caption: "", date: "" },
    { photo: "assets/moments/m_5.jpg", caption: "", date: "" },
  ],

  /* ---------- Guestbook limits (keep in sync with firestore.rules) ---------- */
  limits: { message: 500 },

  /* Sample guestbook entries shown only in demo mode */
  demoWishes: [
    { name: "Sample Guest", relation: "Friend", location: "Kochi", presence: "Attending in person",
      message: "Wishing you both a lifetime of love and happiness!", photoUrl: null,
      createdAt: "2026-12-01T10:00:00Z" },
  ],

  /* ==========================================================
     SUPABASE — paste your keys (see README).
     Project Settings → API: copy "Project URL" and the "anon public" key.
     While anonKey starts with "PASTE" the site runs in demo mode.
     ========================================================== */
  supabase: {
    url: "https://tavsutzpmzzzewhfjvae.supabase.co",
    anonKey: "sb_publishable_sAMJ1P9h1sIyRUiQoqosUA_pufoNupu",  // publishable key (safe to share in the site)
  },
};
