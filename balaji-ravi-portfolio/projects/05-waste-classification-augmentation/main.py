"""Waste classification with augmentation; compares against baseline CNN.
Dataset layout: data/train/<class>/*.jpg and data/val/<class>/*.jpg
"""
import tensorflow as tf
from tensorflow.keras import layers, models
from sklearn.metrics import classification_report
import numpy as np

augment = models.Sequential([
    layers.RandomFlip('horizontal'), layers.RandomRotation(.15),
    layers.RandomZoom(.15), layers.RandomTranslation(.1,.1),
    layers.RandomContrast(.15)])

def build(n_classes):
    m = models.Sequential([layers.Input((128,128,3)), augment,
        layers.Conv2D(32,3,activation='relu',padding='same'), layers.MaxPooling2D(),
        layers.Conv2D(64,3,activation='relu',padding='same'), layers.MaxPooling2D(),
        layers.Conv2D(128,3,activation='relu',padding='same'), layers.MaxPooling2D(),
        layers.Flatten(), layers.Dropout(.4), layers.Dense(128,activation='relu'),
        layers.Dense(n_classes,activation='softmax')])
    m.compile(optimizer='adam', loss='sparse_categorical_crossentropy', metrics=['accuracy'])
    return m

if __name__=='__main__':
    train = tf.keras.utils.image_dataset_from_directory('data/train', image_size=(128,128))
    val = tf.keras.utils.image_dataset_from_directory('data/val', image_size=(128,128))
    model = build(len(train.class_names))
    model.fit(train, validation_data=val, epochs=30)
    y_true = np.concatenate([y for _,y in val])
    y_pred = model.predict(val).argmax(axis=1)
    print(classification_report(y_true, y_pred, target_names=train.class_names))
