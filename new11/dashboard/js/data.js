// Edit this file to use your own data.
// Each lead: {id,date:"YYYY-MM-DD",name,email,mobile,cls,prog,test,pay:"Paid|Failed|Not tried",status:"Appeared|Not yet",score}
// Each failed attempt: {id,date,name,email,mobile,cls,prog,test,attempt,reason,later:"Yes|No"}
var FEE = 300;
// ---------- Sample data (replace with your database / payment gateway) ----------
var TESTS = [
  "JEE Scholarship Test",
  "NEET Scholarship Test",
  "Olympiad Scholarship Test",
  "Foundation Scholarship Test",
];
var PROGRAMS = ["JEE", "NEET", "Olympiads", "School & Boards", "Foundation"];
var CLASSES = ["6", "7", "8", "9", "10", "11", "12"];
var REASONS = ["Insufficient balance", "Bank server down", "OTP failed", "Card declined", "Payment timeout"];
var FN = [
  "Aarav",
  "Diya",
  "Kabir",
  "Ananya",
  "Rohan",
  "Isha",
  "Vihaan",
  "Meera",
  "Arjun",
  "Saanvi",
  "Reyansh",
  "Kiara",
  "Aditya",
  "Riya",
  "Ishaan",
  "Tara",
];
var LN = ["Sharma", "Verma", "Gupta", "Singh", "Mehta", "Khan", "Joshi", "Nair", "Rao", "Das"];
var seed = 7;
function rnd() {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
}
function pick(a) {
  return a[Math.floor(rnd() * a.length)];
}
function iso(d) {
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}
var LEADS = [],
  FAILS = [];
(function () {
  var now = new Date();
  for (var i = 1; i <= 150; i++) {
    var d = new Date(now);
    d.setDate(d.getDate() - Math.floor(rnd() * 60));
    var f = pick(FN),
      l = pick(LN),
      cls = pick(CLASSES);
    var prog = pick(PROGRAMS),
      test = pick(TESTS);
    var r = rnd(),
      pay = r < 0.6 ? "Paid" : r < 0.8 ? "Failed" : "Not tried";
    var L = {
      id: "L" + (1000 + i),
      date: iso(d),
      name: f + " " + l,
      email: (f + "." + l + i).toLowerCase() + "@gmail.com",
      mobile: "9" + String(Math.floor(rnd() * 1e9)).padStart(9, "0"),
      cls: cls,
      prog: prog,
      test: test,
      pay: pay,
      status: pay === "Paid" ? (rnd() < 0.6 ? "Appeared" : "Not yet") : "Not yet",
      score: "",
    };
    if (L.status === "Appeared") L.score = Math.floor(30 + rnd() * 70);
    var nf = pay === "Failed" ? 1 + Math.floor(rnd() * 3) : pay === "Paid" && rnd() < 0.25 ? 1 : 0;
    for (var a = 1; a <= nf; a++)
      FAILS.push({
        id: L.id,
        date: L.date,
        name: L.name,
        email: L.email,
        mobile: L.mobile,
        cls: cls,
        prog: prog,
        test: test,
        attempt: a,
        reason: pick(REASONS),
        later: pay === "Paid" ? "Yes" : "No",
      });
    LEADS.push(L);
  }
})();
