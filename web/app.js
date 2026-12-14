// Expected return: the yearly return from buying one share today, collecting
// its dividends and selling it at a chosen P/E some years from now.
// Runs entirely in the browser. Every input is kept in the page address so a
// link reproduces exactly what you see.
(function () {
  "use strict";

  var FIELDS = ["p", "e", "d", "g", "n", "x", "k"];
  var LO = -0.99, HI = 10; // search range for the return: -99% to +1000% a year

  // What one share pays you: a dividend at the end of each year, growing with
  // earnings at g, then the sale at the end of year n at a P/E of exitPe.
  // Rates are decimals.
  function flows(eps0, div0, g, n, exitPe) {
    var years = [], eps = eps0, div = div0;
    for (var y = 1; y <= n; y++) {
      eps *= 1 + g;
      div *= 1 + g;
      years.push({ year: y, eps: eps, div: div });
    }
    return { years: years, sale: exitPe * eps };
  }

  // Everything the share pays, discounted to today at rate.
  function presentValue(f, rate) {
    var pv = 0;
    f.years.forEach(function (row) { pv += row.div / Math.pow(1 + rate, row.year); });
    return pv + f.sale / Math.pow(1 + rate, f.years.length);
  }

  // Every payment is positive, so the value falls steadily as the rate rises
  // and halving the range finds the rate where it equals the price.
  // Returns the rate, or "low"/"high" if it is outside the search range.
  function expectedReturn(price, f) {
    if (presentValue(f, LO) < price) return "low";
    if (presentValue(f, HI) > price) return "high";
    var lo = LO, hi = HI;
    for (var i = 0; i < 200; i++) {
      var mid = (lo + hi) / 2;
      if (presentValue(f, mid) > price) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }

  function $(id) { return document.getElementById(id); }

  function num(x, digits) {
    return x.toLocaleString("en-US", { maximumFractionDigits: digits == null ? 0 : digits,
                                       minimumFractionDigits: digits == null ? 0 : digits });
  }

  function minus(s) { return s.charAt(0) === "-" ? "&minus;" + s.slice(1) : s; }

  function pct(x, digits) {
    if (x === "low") return "below &minus;99%";
    if (x === "high") return "above 1,000%";
    return minus(num(x * 100, digits == null ? 1 : digits) + "%");
  }

  function money(x) { return minus(num(x, 2)); }

  function times(x) { return minus(num(x, Math.abs(x) < 10 ? 1 : 0)) + "&times;"; }

  function read() {
    var v = {};
    FIELDS.forEach(function (k) { v[k] = parseFloat($(k).value); });
    return v;
  }

  // Check inputs; return a plain-English problem or "".
  function problem(v) {
    var names = { p: "share price", e: "earnings per share", d: "dividend per share",
                  g: "earnings growth", n: "years you hold it", x: "P/E when you sell",
                  k: "return you want" };
    for (var i = 0; i < FIELDS.length; i++) {
      if (!isFinite(v[FIELDS[i]])) return "Fill in the " + names[FIELDS[i]] + ".";
    }
    if (v.p <= 0) return "Share price must be above zero.";
    if (v.e <= 0) return "Earnings per share must be above zero. With a loss there's no P/E to work from; try a normal year's earnings instead.";
    if (v.d < 0) return "Dividend can't be negative. Put 0 if the company pays none.";
    if (v.n < 1 || v.n > 30 || Math.round(v.n) !== v.n) return "Years you hold it must be a whole number from 1 to 30.";
    if (v.x <= 0) return "P/E when you sell must be above zero.";
    if (v.g <= -100 || v.k <= -100) return "Rates must be above &minus;100%.";
    return "";
  }

  function render() {
    var v = read();
    var issue = problem(v);
    $("sensitivity").innerHTML = "";
    $("years").innerHTML = "";
    Array.prototype.forEach.call(document.querySelectorAll(".years"), function (el) {
      el.textContent = isFinite(v.n) ? v.n : "";
    });
    if (issue) {
      $("result").innerHTML = '<p class="warn">' + issue + "</p>";
      saveToAddress();
      return;
    }

    var g = v.g / 100, k = v.k / 100, n = v.n;
    var pe0 = v.p / v.e;
    var f = flows(v.e, v.d, g, n, v.x);
    var R = expectedReturn(v.p, f);
    var yieldNow = v.d / v.p;
    var peChange = Math.pow(v.x / pe0, 1 / n) - 1;

    var html = '<p class="answer">Buy at ' + times(pe0) + " earnings, sell at " + times(v.x) +
      " in " + n + (n === 1 ? " year" : " years") + ", and you earn <b>" + pct(R) + "</b> a year.</p>";

    // The rough split: dividend yield + earnings growth + yearly change in P/E.
    html += '<table class="cost facts split">' +
      "<tr><th>Dividend yield today</th><td>" + pct(yieldNow) + "</td></tr>" +
      "<tr><th>Earnings growth</th><td>" + pct(g) + "</td></tr>" +
      "<tr><th>Change in P/E</th><td>" + pct(peChange) + " a year, " + times(pe0) + " to " + times(v.x) + "</td></tr>" +
      "<tr><th>Rough total</th><td>" + pct(yieldNow + g + peChange) + "</td></tr>" +
      "<tr><th>Exact return</th><td><b>" + pct(R) + "</b> a year</td></tr>" +
      "</table>";
    html += '<p class="small">The parts compound on each other, so the rough total is close but not exact.</p>';

    // The most you could pay and still earn the return you want.
    var maxPrice = presentValue(f, k);
    var gap = maxPrice / v.p - 1;
    html += '<p class="answer">To earn ' + pct(k) + " a year, pay at most <b>" + money(maxPrice) + "</b> a share, " +
      (Math.abs(gap) < 0.0005 ? "the same as today's price."
        : pct(Math.abs(gap)) + (gap < 0 ? " below" : " above") + " today's price.") + "</p>";

    var total = 0;
    f.years.forEach(function (row) { total += row.div; });
    html += '<table class="cost facts">' +
      "<tr><th>You pay</th><td>" + money(v.p) + "</td></tr>" +
      "<tr><th>Dividends you collect</th><td>" + money(total) + "</td></tr>" +
      "<tr><th>You sell for</th><td>" + money(f.sale) + "</td></tr>" +
      "<tr><th>Money back</th><td>" + num((total + f.sale) / v.p, 2) + "&times; what you paid</td></tr>" +
      "</table>";

    $("result").innerHTML = html;
    $("sensitivity").innerHTML = sensitivity(v, g, n);
    $("years").innerHTML = yearsTable(f, n, v.x);
    saveToAddress();
  }

  function sensitivity(v, g, n) {
    var xs = [-0.4, -0.2, 0, 0.2, 0.4].map(function (s) { return v.x * (1 + s); });
    var gs = [-0.04, -0.02, 0, 0.02, 0.04].map(function (s) { return g + s; });
    var head = "<tr><th>P/E at sale</th>" + gs.map(function (gg) {
      return "<th>" + pct(gg, 0) + "</th>";
    }).join("") + "</tr>";
    var rows = xs.map(function (xx, i) {
      return "<tr><th>" + times(xx) + "</th>" + gs.map(function (gg, j) {
        var cls = i === 2 && j === 2 ? ' class="base"' : "";
        if (gg <= -1) return "<td" + cls + ">n/a</td>";
        return "<td" + cls + ">" + pct(expectedReturn(v.p, flows(v.e, v.d, gg, n, xx)), 1) + "</td>";
      }).join("") + "</tr>";
    }).join("");
    return '<table class="grid"><thead><tr><th></th><th colspan="5" style="text-align:center">Earnings growth a year</th></tr>' +
      head + "</thead><tbody>" + rows + "</tbody></table>";
  }

  function yearsTable(f, n, exitPe) {
    var rows = "", total = 0;
    f.years.forEach(function (row) {
      total += row.div;
      rows += "<tr><td>Year " + row.year + "</td><td>" + money(row.eps) + "</td><td>" + money(row.div) + "</td></tr>";
    });
    rows += "<tr><th>Dividends in total</th><th></th><th>" + money(total) + "</th></tr>";
    rows += "<tr><td>Sell at " + times(exitPe) + " year " + n + " earnings</td><td></td><td>" + money(f.sale) + "</td></tr>";
    return '<table class="years"><thead><tr><th></th><th>Earnings per share</th><th>Dividend per share</th></tr></thead><tbody>' +
      rows + "</tbody></table>";
  }

  function saveToAddress() {
    var q = new URLSearchParams();
    FIELDS.forEach(function (k) { if ($(k).value !== "") q.set(k, $(k).value); });
    history.replaceState(null, "", "?" + q.toString());
  }

  function loadFromAddress() {
    var q = new URLSearchParams(location.search);
    FIELDS.forEach(function (k) {
      var x = q.get(k);
      if (x !== null && x !== "" && isFinite(parseFloat(x))) $(k).value = x;
    });
  }

  $("share").addEventListener("click", function () {
    var done = function () {
      $("shared").textContent = "Copied.";
      setTimeout(function () { $("shared").textContent = ""; }, 2000);
    };
    if (navigator.clipboard) {
      navigator.clipboard.writeText(location.href).then(done, function () {
        $("shared").textContent = location.href;
      });
    } else {
      $("shared").textContent = location.href;
    }
  });

  $("inputs").addEventListener("input", render);
  $("inputs").addEventListener("submit", function (ev) { ev.preventDefault(); });
  loadFromAddress();
  render();

  // For tests.
  window.expectedReturn = { flows: flows, presentValue: presentValue, expectedReturn: expectedReturn };
})();
