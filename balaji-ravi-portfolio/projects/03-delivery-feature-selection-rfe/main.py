"""RFE feature selection for delivery-time regression.
Usage: python main.py features.csv target_column
"""
import sys, pandas as pd
from sklearn.feature_selection import RFE
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import cross_val_score

def main(path, target):
    df = pd.read_csv(path)
    X, y = df.drop(columns=[target]), df[target]
    for n in range(1, min(12, X.shape[1]+1)):
        rfe = RFE(LinearRegression(), n_features_to_select=n).fit(X,y)
        score = cross_val_score(LinearRegression(), X.loc[:,rfe.support_], y, cv=5).mean()
        print(n, list(X.columns[rfe.support_]), round(score,4))
    scaler = StandardScaler()
    Xs = scaler.fit_transform(X)
    print('Scaled coefficients:', LinearRegression().fit(Xs,y).coef_)

if __name__=='__main__':
    main(sys.argv[1], sys.argv[2])
