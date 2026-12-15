# Expected Return Calculator

Day 4 of [Tiny Investment Tools](https://tinyinvestmenttools.xyz/). Type in a
price, earnings, growth and the P/E you expect when you sell, and see the yearly
return you would earn.

Live at <https://tinyinvestmenttools.xyz/tools/expected-return/>.

A share pays you in three ways: the dividends, the growth in earnings, and any
change in the price the market puts on those earnings. This calculator takes
your guess for each, works out the exact yearly return (the internal rate of
return), shows the rough split into those three parts, and tells you the most
you could pay to earn the return you want. All the maths runs in your browser,
and every input goes in the page address, so a link reproduces exactly what you
ran.

## What's here

- `web/index.html`, `web/app.js`, `web/app.css`: the whole calculator. Plain
  HTML, CSS and JavaScript, no framework, no libraries, no build step.
- `web/touches.js`, `web/touches.css`: small touches shared by every Tiny
  Investment Tools calculator: reading numbers typed as 1.2bn, $62k or
  0.2 + 0.75, arrow-key nudges, copying the answer, and footnotes from
  market history that turn up when your numbers match a famous moment.
  The same files are copied into each calculator's repo; change them in one,
  copy them to all.

## How it's published

The site lives in the
[umbrella](https://github.com/Tiny-Investment-Tools/umbrella) repo. Its deploy
workflow checks out this repo and copies `web/` to `/tools/expected-return/`.
The umbrella site deploys on every push to its `main` branch and every night, so
a change here goes live at the next umbrella deploy. To publish it sooner, run
the umbrella "Publish site" workflow by hand.

The page borrows the site's shared `style.css` (`../../style.css`) and links
back to the site's tool page (`../expected-return-about/`). The X preview
picture (`/cards/expected-return.png`) is made and kept in umbrella too. So the
page looks right only inside the built site.

## Preview locally

Clone this repo inside your umbrella checkout, then build the site:

```
cd umbrella
git clone https://github.com/Tiny-Investment-Tools/expected-return-calculator.git
python3 build.py
python3 -m http.server -d public 8000
```

Then open http://localhost:8000/tools/expected-return/.
