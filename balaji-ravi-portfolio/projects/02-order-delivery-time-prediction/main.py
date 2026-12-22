"""Order delivery time prediction - reproducible template.
Usage: python main.py orders.csv  (columns: order_time, delivery_time, distance_km)
"""
import sys, pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error

def main(path):
    df = pd.read_csv(path, parse_dates=['order_time','delivery_time'])
    df['duration_min'] = (df.delivery_time-df.order_time).dt.total_seconds()/60
    df['order_hour'] = df.order_time.dt.hour
    df['day_of_week'] = df.order_time.dt.dayofweek
    X = df[['distance_km','order_hour','day_of_week']].fillna(0)
    y = df['duration_min']
    Xtr,Xte,ytr,yte = train_test_split(X,y,test_size=.2,random_state=42)
    model = LinearRegression().fit(Xtr,ytr)
    pred = model.predict(Xte)
    print('MAE', mean_absolute_error(yte,pred))
    print('RMSE', mean_squared_error(yte,pred)**.5)
    print('Coefficients', dict(zip(X.columns, model.coef_)))

if __name__=='__main__':
    main(sys.argv[1] if len(sys.argv)>1 else 'orders.csv')
