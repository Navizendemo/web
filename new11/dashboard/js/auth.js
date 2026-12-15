// Demo login only: anyone can read this file. Use a real server login before putting real data here.
var USER = "admin",
  PASS = "admin123";
function login() {
  if (document.getElementById("u").value === USER && document.getElementById("p").value === PASS) {
    try {
      sessionStorage.setItem("nz_user", USER);
    } catch (e) {}
    location.href = "dashboard.html";
  } else document.getElementById("lerr").textContent = "Username or password is incorrect.";
}
document.getElementById("lbtn").onclick = login;
document.getElementById("p").addEventListener("keydown", function (e) {
  if (e.key === "Enter") login();
});
