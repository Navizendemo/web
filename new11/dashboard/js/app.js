// Filters, tabs and CSV export. The data itself lives in dashboard.html (plain table rows).
var $ = function (i) {
  return document.getElementById(i);
};
var cur = "led",
  NAMES = { led: "leads", reg: "registered-paid", fail: "payment-failed" };
function match(tr) {
  var a = $("f1").value,
    b = $("f2").value,
    k = $("fk").value,
    D = tr.dataset;
  if (a && D.date < a) return false;
  if (b && D.date > b) return false;
  if (k && D.cls !== k) return false;
  if ($("fst").value && D.state !== $("fst").value) return false;
  if ($("fcy").value && D.city !== $("fcy").value) return false;
  if ($("fc").value && D.test !== $("fc").value) return false;
  if (cur === "led") {
    if ($("fs").value && D.src !== $("fs").value) return false;
  } else if ($("fm").value && D.mode !== $("fm").value) return false;
  return true;
}
function render() {
  var tabs = document.querySelectorAll(".tab");
  ["led", "reg", "fail"].forEach(function (id) {
    var shown = 0;
    document.querySelectorAll("#" + id + " tbody tr").forEach(function (tr) {
      var ok = match(tr);
      tr.classList.toggle("hide", !ok);
      if (ok) shown++;
    });
    document.querySelectorAll('.tab[data-t="' + id + '"]').forEach(function (t) {
      var lbl = t.textContent.replace(/ \(\d+\)$/, "");
      t.textContent = lbl + " (" + shown + ")";
      t.classList.toggle("on", id === cur);
    });
    $(id).classList.toggle("hide", id !== cur);
    if (id === cur) {
      $("cnt").textContent = shown + " records";
      $("none").classList.toggle("hide", shown > 0);
      $(id).classList.toggle("hide", shown === 0);
    }
  });
  $("g2").classList.toggle("hide", cur === "led");
  $("g3").classList.toggle("hide", cur !== "led");
}
function exportCsv() {
  var q = function (v) {
    v = String(v);
    return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  };
  var lines = [];
  var heads = [].map.call(document.querySelectorAll("#" + cur + " th"), function (h) {
    return q(h.textContent);
  });
  lines.push(heads.join(","));
  document.querySelectorAll("#" + cur + " tbody tr").forEach(function (tr) {
    if (tr.classList.contains("hide")) return;
    lines.push(
      [].map
        .call(tr.children, function (c) {
          return q(c.textContent);
        })
        .join(","),
    );
  });
  var d = new Date(),
    s =
      d.getFullYear() +
      "-" +
      String(d.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getDate()).padStart(2, "0");
  var a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
  a.download = NAMES[cur] + "-" + s + ".csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
}
var CITIES = [
  ["Delhi", "Delhi"],
  ["Gurugram", "Haryana"],
  ["Noida", "Uttar Pradesh"],
  ["Lucknow", "Uttar Pradesh"],
  ["Jaipur", "Rajasthan"],
  ["Mumbai", "Maharashtra"],
  ["Pune", "Maharashtra"],
  ["Patna", "Bihar"],
  ["Kolkata", "West Bengal"],
  ["Bengaluru", "Karnataka"],
  ["Hyderabad", "Telangana"],
  ["Chandigarh", "Chandigarh"],
];
function fillCities() {
  var s = $("fst").value,
    c = $("fcy").value;
  $("fcy").innerHTML =
    '<option value="">All cities</option>' +
    CITIES.filter(function (x) {
      return !s || x[1] === s;
    })
      .map(function (x) {
        return "<option>" + x[0] + "</option>";
      })
      .join("");
  $("fcy").value = c;
}
$("fst").addEventListener("change", fillCities);
fillCities();
try {
  if (!sessionStorage.getItem("nz_user")) location.replace("login.html");
} catch (e) {}
["f1", "f2", "fc", "fk", "fm", "fs", "fst", "fcy"].forEach(function (i) {
  $(i).addEventListener("change", render);
});
$("reset").onclick = function () {
  $("fst").value = "";
  fillCities();
  ["f1", "f2", "fc", "fk", "fm", "fs", "fst", "fcy"].forEach(function (i) {
    $(i).value = "";
  });
  render();
};
$("tabs").onclick = function (e) {
  var t = e.target.getAttribute("data-t");
  if (t) {
    cur = t;
    render();
  }
};
$("exp").onclick = exportCsv;
$("out").onclick = function () {
  try {
    sessionStorage.removeItem("nz_user");
  } catch (e) {}
  location.href = "login.html";
};
render();
