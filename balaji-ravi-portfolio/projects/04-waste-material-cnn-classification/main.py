"""Waste image classification CNN (7 classes).
Dataset layout: data/train/<class>/*.jpg and data/val/<class>/*.jpg
"""
import tensorflow as tf
from tensorflow.keras import layers, models, callbacks

CLASSES = ['food_waste','metal','paper','plastic','other','cardboard','glass']
def build():
    m = models.Sequential([layers.Input((128,128,3))])
    for f in (32,64,128):
        m += [layers.Conv2D(f,3,activation='relu',padding='same'),
              layers.BatchNormalization(), layers.MaxPooling2D()]
    m += [layers.Flatten(), layers.Dropout(.4),
          layers.Dense(128,activation='relu'), layers.Dense(len(CLASSES),activation='softmax')]
    m.compile(optimizer='adam', loss='sparse_categorical_crossentropy', metrics=['accuracy'])
    return m

if __name__=='__main__':
    train = tf.keras.utils.image_dataset_from_directory('data/train', image_size=(128,128))
    val = tf.keras.utils.image_dataset_from_directory('data/val', image_size=(128,128))
    build().fit(train, validation_data=val, epochs=30, callbacks=[
        callbacks.ReduceLROnPlateau(patience=3),
        callbacks.ModelCheckpoint('best.keras', save_best_only=True)])
