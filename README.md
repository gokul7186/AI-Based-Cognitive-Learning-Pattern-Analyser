# AI-Based Cognitive Learning Pattern Analyser

An intelligent web application that tracks and analyses student cognitive learning patterns using Machine Learning. The system monitors behavioural signals, evaluates quiz performance, and delivers personalised insights to improve learning outcomes.

---

## Features

- **User Authentication** – Secure signup and login system
- **Behavioural Analysis** – Tracks distraction events and focus patterns using ML
- **Performance Tracking** – Records quiz scores and learning progress over time
- **Analytics Reports** – Generates detailed reports on learning behaviour and performance
- **ML Predictions** – Scikit-learn powered model predicts cognitive state and learning efficiency
- **REST API** – Full Django REST Framework API backend
- **Responsive Frontend** – Vanilla HTML/CSS/JS frontend with dashboard, quiz, and analytics views

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Django 4.2, Django REST Framework |
| Machine Learning | Scikit-learn, NumPy, Pandas |
| Database | SQLite (default) / MySQL |
| Frontend | HTML5, CSS3, JavaScript |
| Auth | Django built-in authentication |
| CORS | django-cors-headers |

---

## Project Structure

```
Innoverse/
├── config/                  # Django project settings & URLs
├── behavioral_analysis/     # ML model, distraction tracking, behavioural API
├── performance_tracking/    # Quiz scores, progress tracking API
├── analytics_reports/       # Report generation API
├── frontend/                # HTML templates & static assets
│   ├── css/
│   ├── js/
│   └── *.html
├── ml_dataset.csv           # Training dataset for ML model
├── train_ml_model.py        # Script to train and save the ML model
├── manage.py
└── requirements.txt
```

---

## Getting Started

### Prerequisites

- Python 3.9+
- pip

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/gokul7186/AI-Based-Cognitive-Learning-Pattern-Analyser.git
   cd AI-Based-Cognitive-Learning-Pattern-Analyser
   ```

2. **Create and activate a virtual environment**
   ```bash
   python -m venv venv
   # Windows
   venv\Scripts\activate
   # macOS/Linux
   source venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Apply database migrations**
   ```bash
   python manage.py migrate
   ```

5. **Train the ML model**
   ```bash
   python train_ml_model.py
   ```

6. **Run the development server**
   ```bash
   python manage.py runserver
   ```

7. **Open in browser**
   ```
   http://127.0.0.1:8000
   ```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup/` | Register a new user |
| POST | `/api/auth/login/` | Login and get token |
| GET/POST | `/api/behavioral/` | Behavioural analysis data |
| GET/POST | `/api/performance/` | Performance tracking data |
| GET | `/api/analytics/` | Analytics reports |

---

## ML Model

The machine learning model is trained on `ml_dataset.csv` and uses features such as:

- Focus duration
- Number of distraction events
- Quiz completion rate
- Session length
- Performance scores

The trained model is saved as `behavioral_analysis/trained_model.pkl` and is loaded automatically by the backend for real-time predictions.

To retrain the model:
```bash
python train_ml_model.py
```

---

## Environment Variables

Create a `.env` file in the root directory:

```env
SECRET_KEY=your-secret-key-here
DEBUG=True
```

---

## License

This project is developed for educational and research purposes.

---

## Author

**V. Gokul**  
[GitHub](https://github.com/gokul7186)
