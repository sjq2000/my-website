"""Refresh the shared navigation on the existing body calculators."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
TOOLS = [
    ("height-prediction", "身高预测计算器", "M4 20V4h4v16M4 8h4M4 12h3M4 16h4",
     "根据出生时间、测量时间和当前身高，估算同龄百分位与成年身高参考值。"),
    ("fitness-calculator", "体测计算器", "M3 12h4l3-8 4 16 3-8h4",
     "输入体测成绩，对比中国男大学生的体质数据。"),
    ("body-fat-calculator", "体脂率计算器", "M5 7h14l2 13H3L5 7zM8 7a4 4 0 0 1 8 0M12 7l2-3",
     "输入身高、体重、腰围，自动计算体脂率、去脂肪体重和 FFMI。"),
    ("testosterone", "睾酮评估", "M9 3h6M10 3v7l-6 9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2l-6-9V3M7 16h10",
     "输入睾酮值，查看同龄百分位和评估结果。"),
    ("muscle-potential", "增肌潜力计算器", "M3 9v6M6 6v12M6 12h12M18 6v12M21 9v6",
     "根据身体数据估算自然训练状态下的增肌潜力。"),
    ("bio-age-calculator", "生理年龄计算器", "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
     "输入出生年份、检测年份和常规血液指标，基于 Phenotypic Age 模型估算生理年龄。"),
]

def icon(path):
    return f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="{path}"/></svg>'

def header():
    return '''<nav class="site-nav">
  <a href="../index.html" class="nav-brand"><span class="brand-mark">SJQ</span><span class="brand-text">身体数据实验室</span></a>
  <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="siteMenu" aria-label="打开导航">☰</button>
  <ul class="nav-links" id="siteMenu">
    <li><a href="../index.html">首页</a></li>
    <li class="nav-dropdown">
      <a href="../body-lab/index.html" class="active">项目</a>
      <div class="nav-dropdown-menu">
        <a href="../body-lab/index.html" class="active">身体素质实验室</a>
        <a href="../gene-lab-2/index.html#start">基因分析实验室</a>
        <a href="../gene-lab-3/index.html">基因实验室2</a>
        <a href="../pages/private-service.html">私人分析服务</a>
        <a href="../support.html">支持宋珏清</a>
      </div>
    </li>
    <li><a href="../pages/column.html">专栏</a></li>
  </ul>
</nav>'''

def sidebar(active):
    entries = [("index", "实验室概览", "M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z")] + [
        (slug, title, path) for slug, title, path, _ in TOOLS
    ]
    links = []
    for slug, title, path in entries:
        href = "../body-lab/index.html" if slug == "index" else f"../pages/{slug}.html"
        current = ' aria-current="page"' if slug == active else ""
        links.append(f'  <a href="{href}"{current}>{icon(path)}<span>{title}</span></a>')
    return '<aside class="body-lab-sidebar" aria-label="实验室导航">\n  <div class="body-lab-cap">身体指标</div>\n' + "\n".join(links) + '\n</aside>'

for slug, *_ in TOOLS:
    file = ROOT / "pages" / f"{slug}.html"
    html = file.read_text(encoding="utf-8")
    html = re.sub(r'<aside class="body-lab-sidebar".*?</aside>\s*', "", html, flags=re.S)
    html, count = re.subn(r'<nav\b[^>]*>.*?</nav>', lambda _: header() + "\n" + sidebar(slug), html, count=1, flags=re.S | re.I)
    assert count == 1, file
    html = re.sub(r'<body(?:\s+class="body-lab-page")?>', '<body class="body-lab-page">', html, count=1)
    html = re.sub(r'\s*<link rel="stylesheet" href="../assets/body-lab.css[^"]*">', "", html)
    html = re.sub(r'\s*<link rel="stylesheet" href="../gene-lab-3/nav.css[^"]*">', "", html)
    html = re.sub(r'\s*<script src="../assets/body-lab-nav.js[^"]*" defer></script>', "", html)
    html = re.sub(r'../assets/i18n.js(?:\?[^"]*)?', '../assets/i18n.js?v=body-lab-1', html)
    html = html.replace("</head>", '  <link rel="stylesheet" href="../gene-lab-3/nav.css?v=20">\n  <link rel="stylesheet" href="../assets/body-lab.css?v=2">\n  <script src="../assets/body-lab-nav.js?v=1" defer></script>\n</head>', 1)
    file.write_text(html, encoding="utf-8")

cards = "\n".join(
    f'    <a class="body-lab-card" href="../pages/{slug}.html">{icon(path)}<h2>{title}</h2><p>{desc}</p></a>'
    for slug, title, path, desc in TOOLS
)
hub = f'''<!doctype html>
<html lang="zh">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>身体素质实验室 · SJQ Lab</title>
  <link rel="stylesheet" href="../assets/theme-light.css">
  <link rel="stylesheet" href="../gene-lab-3/nav.css?v=20">
  <link rel="stylesheet" href="../assets/body-lab.css?v=2">
  <script src="../assets/body-lab-nav.js?v=1" defer></script>
  <script src="../assets/theme.js"></script>
</head>
<body class="body-lab-page">
{header()}
{sidebar("index")}
<main class="page-container">
  <div class="page-header">
    <h1>身体素质实验室</h1>
    <p>选择身体指标，进行计算与评估。</p>
  </div>
  <div class="body-lab-cards">
{cards}
  </div>
</main>
<script src="../assets/i18n.js?v=body-lab-1"></script>
</body>
</html>
'''
folder = ROOT / "body-lab"
folder.mkdir(exist_ok=True)
(folder / "index.html").write_text(hub, encoding="utf-8")
