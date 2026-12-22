"""Stock forecasting with Simple RNN / LSTM / GRU, 65-day windows.
Usage: python main.py prices.csv  (columns: date, AMZN, GOOGL, IBM, MSFT)
Scaler is fit on training data only to avoid leakage.
"""
import sys, numpy as np, pandas as pd
from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics import mean_absolute_error, mean_squared_error
import tensorflow as tf
from tensorflow.keras import layers, models

WINDOW = 65
def windows(data):
    X = np.array([data[i:i+WINDOW] for i in range(len(data)-WINDOW)])
    y = data[WINDOW:]
    return X, y

def build(kind, shape, outputs):
    rnn = {'rnn':layers.SimpleRNN,'lstm':layers.LSTM,'gru':layers.GRU}[kind]
    m = models.Sequential([layers.Input(shape), rnn(64), layers.Dense(outputs)])
    m.compile(optimizer='adam', loss='mse')
    return m

if __name__=='__main__':
    df = pd.read_csv(sys.argv[1], parse_dates=['date']).sort_values('date')
    cols = [c for c in df.columns if c!='date']
    values = df[cols].values.astype(float)
    split = int(len(values)*.8)
    scaler = MinMaxScaler().fit(values[:split])
    scaled = scaler.transform(values)
    X,y = windows(scaled)
    cut = split-WINDOW
    for kind in ('rnn','lstm','gru'):
        model = build(kind, X.shape[1:], len(cols))
        model.fit(X[:cut], y[:cut], epochs=20, batch_size=32, verbose=0)
        pred = scaler.inverse_transform(model.predict(X[cut:]))
        true = scaler.inverse_transform(y[cut:])
        print(kind.upper(), 'MAE', mean_absolute_error(true,pred),
              'RMSE', mean_squared_error(true,pred)**.5)
