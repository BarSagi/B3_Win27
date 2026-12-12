// data.js
// Fake data for the layout. All names, places and job details are made up.
// Later this will be replaced by the real data from the municipalities.

const MUNICIPALITIES = [
  { id: "carmiel", name: "כרמיאל" },
  { id: "mishgav", name: "משגב" },
  { id: "majd", name: "מג'דל כרום" },
];

const ROLE_TYPES = ["הדרכה", "ריכוז נוער", "הפעלת חוגים", "מדריך/ת קבוצה"];
const EDUCATION_LEVELS = ["ללא דרישת תואר", "תעודה", "תואר ראשון"];
const EXPERIENCE_LEVELS = ["ללא ניסיון", "עד שנה", "שנתיים ומעלה"];

// status: "active" | "frozen" | "filled"
const JOBS = [
  {
    id: 1,
    title: "מדריך/ת בתנועת נוער",
    municipality: "carmiel",
    roleType: "הדרכה",
    scope: 50,
    location: "מתנ\"ס כרמיאל, רחוב הנשיא",
    education: "ללא דרישת תואר",
    experience: "ללא ניסיון",
    hours: "אחר הצהריים, 16:00-20:00",
    transit: "קווים 1, 4 - תחנה במרחק 200 מטר",
    distanceKm: 2,
    salary: "לפי מכרז הרשות",
    status: "active",
    deadline: "2026-12-30",
    description: "הדרכת קבוצות של בני נוער בגילאי 12-14 בתנועה מקומית. מתאים לצעירים בתחילת דרכם.",
    requirements: ["גיל 18 ומעלה", "נכונות לעבוד אחר הצהריים", "יכולת עבודה בקבוצה"],
  },
  {
    id: 2,
    title: "רכז/ת נוער ביישוב",
    municipality: "carmiel",
    roleType: "ריכוז נוער",
    scope: 100,
    location: "אגף הנוער, בניין העירייה",
    education: "תעודה",
    experience: "שנתיים ומעלה",
    hours: "משרה מלאה, ימים א'-ה'",
    transit: "תחנה מרכזית, קו 2 ישיר",
    distanceKm: 3,
    salary: "לפי דרגה",
    status: "active",
    deadline: "2027-01-10",
    description: "ריכוז פעילות הנוער ביישוב, תיאום מתנדבים והפעלת מועדונים שבועיים.",
    requirements: ["תעודת הדרכה או תואר", "ניסיון בהפעלת קבוצות של נוער", "רישיון נהיגה - יתרון"],
  },
  {
    id: 3,
    title: "מפעיל/ת חוגי ספורט וחינוך בלתי פורמלי",
    municipality: "mishgav",
    roleType: "הפעלת חוגים",
    scope: 60,
    location: "מרכז קהילתי משגב",
    education: "ללא דרישת תואר",
    experience: "עד שנה",
    hours: "אחר הצהריים ושישי בבוקר",
    transit: "קו 5 - תחנה במרחק 500 מטר",
    distanceKm: 9,
    salary: "לא צוין",
    status: "active",
    deadline: "2026-12-20",
    description: "הפעלה של חוגים בתחומי ספורט, אומנות ומדע לילדים ובני נוער.",
    requirements: ["גיל 18 ומעלה", "אהבה לעבודה עם ילדים"],
  },
  {
    id: 4,
    title: "מדריך/ת קבוצה - שבט צעירים",
    municipality: "majd",
    roleType: "מדריך/ת קבוצה",
    scope: 40,
    location: "מתנ\"ס מג'דל כרום",
    education: "ללא דרישת תואר",
    experience: "ללא ניסיון",
    hours: "ימי שלישי ורביעי, 17:00-19:00",
    transit: "אוטובוס מקומי - תחנה ליד המתנ\"ס",
    distanceKm: 6,
    salary: "לפי מכרז הרשות",
    status: "frozen",
    deadline: "2026-11-30",
    description: "הובלת קבוצת בני נוער בשבט צעיר, כולל תכנון פעילויות שבועיות.",
    requirements: ["גיל 18 ומעלה", "ניסיון בתנועת נוער - יתרון"],
  },
  {
    id: 5,
    title: "מנחה סדנאות יצירה לנוער",
    municipality: "majd",
    roleType: "הפעלת חוגים",
    scope: 30,
    location: "ספרייה עירונית",
    education: "ללא דרישת תואר",
    experience: "ללא ניסיון",
    hours: "יום שני, 15:00-18:00",
    transit: "קו 3 - תחנה במרחק 100 מטר",
    distanceKm: 6,
    salary: "לא צוין",
    status: "filled",
    deadline: "2026-10-15",
    description: "הנחיית סדנאות ציור וקרמיקה לבני נוער. המשרה אוישה.",
    requirements: ["עניין באומנות"],
  },
];

// Fake applications. A real app would get these from the database.
const SAMPLE_APPLICATIONS = [
  { id: 101, jobId: 1, name: "נועה כהן", phone: "050-0000000", status: "בבחינה", date: "2026-12-01" },
  { id: 102, jobId: 2, name: "יוסי לוי", phone: "052-0000000", status: "בבחינה", date: "2026-12-03" },
  { id: 103, jobId: 1, name: "מיכל ברק", phone: "054-0000000", status: "התקבל", date: "2026-11-28" },
];
