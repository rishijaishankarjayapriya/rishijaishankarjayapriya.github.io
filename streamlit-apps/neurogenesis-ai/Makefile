.PHONY: install train train-fast test run docker
install:
	pip install -r requirements.txt
train:
	python3 scripts/train.py
train-fast:
	python3 scripts/train.py --fast
test:
	python3 -m unittest discover -s tests -v
run:
	python3 -m app.server
docker:
	docker compose up --build
streamlit:
	streamlit run streamlit_app.py
