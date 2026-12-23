import pandas as pd

df = pd.read_csv("data/ai4i2020.csv")
print("Rows:", len(df))
print("Columns:", list(df.columns))
print("Failure rate:", round(df["Machine failure"].mean(), 3))
print(df.head(3))