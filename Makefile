all:
	poetry run mkdocs build -d ../thai-and-lanna-temple-figures_gh-pages/

serve:
	poetry run mkdocs serve --watch ../thai-and-lanna-temple-figures_gh-pages/
