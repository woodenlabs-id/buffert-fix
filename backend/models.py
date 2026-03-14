from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class FoodCounter(db.Model):
    __tablename__ = 'food_counters'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    type = db.Column(db.String(20), default='SINGLE') # SINGLE or MULTI
    welcome_message = db.Column(db.String(200), default='Selamat Datang di Smart Buffet!')
    pending_command = db.Column(db.String(50)) # e.g., 'RESET'
    
    # Relationships
    foods = db.relationship('Food', backref='counter', lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'type': self.type,
            'welcome_message': self.welcome_message,
            'pending_command': self.pending_command,
            'foods': [f.to_dict() for f in self.foods]
        }

class Food(db.Model):
    __tablename__ = 'foods'
    id = db.Column(db.Integer, primary_key=True)
    counter_id = db.Column(db.Integer, db.ForeignKey('food_counters.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    price_per_gram = db.Column(db.Float, default=100.0)
    port_index = db.Column(db.Integer, default=0) # 0, 1, or 2

    def to_dict(self):
        return {
            'id': self.id,
            'counter_id': self.counter_id,
            'name': self.name,
            'price_per_gram': self.price_per_gram,
            'port_index': self.port_index
        }

class RFIDTag(db.Model):
    id = db.Column(db.String(50), primary_key=True) # The RFID UID
    name = db.Column(db.String(100), nullable=False) # Assigned User/Tray Name
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'created_at': self.created_at.isoformat()
        }

class Transaction(db.Model):
    __tablename__ = 'transactions'
    id = db.Column(db.Integer, primary_key=True)
    counter_id = db.Column(db.Integer, db.ForeignKey('food_counters.id'), nullable=False)
    tag_id = db.Column(db.String(50), nullable=False)
    items = db.Column(db.JSON, nullable=False) # e.g., [{"type": "Daging", "weight": 120.5}]
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'counter_id': self.counter_id,
            'tag_id': self.tag_id,
            'items': self.items,
            'timestamp': self.timestamp.isoformat()
        }

class ErrorLog(db.Model):
    __tablename__ = 'error_logs'
    id = db.Column(db.Integer, primary_key=True)
    counter_id = db.Column(db.Integer, db.ForeignKey('food_counters.id'))
    message = db.Column(db.String(255), nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'counter_id': self.counter_id,
            'message': self.message,
            'timestamp': self.timestamp.isoformat()
        }

class SystemConfig(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    key = db.Column(db.String(50), unique=True, nullable=False)
    value = db.Column(db.String(255), nullable=False)

    def to_dict(self):
        return {
            'key': self.key,
            'value': self.value
        }
