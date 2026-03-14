from flask import Flask, request, jsonify
from flask_cors import CORS
from models import db, FoodCounter, Transaction, ErrorLog, SystemConfig, RFIDTag, Food
from datetime import datetime
import os
from werkzeug.utils import secure_filename
from sqlalchemy import func

app = Flask(__name__)
CORS(app)

# Configuration
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///smart_buffet.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['UPLOAD_FOLDER'] = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'static', 'uploads')
app.config['MAX_CONTENT_LENGTH'] = 5 * 1024 * 1024 # 5MB limit


db.init_app(app)

# In-memory station status
# Format: { counter_id: { "status": "IDLE", "tag": None, "info": "" } }
counter_statuses = {}

with app.app_context():
    db.create_all()
    # Initialize default config if not exists
    if not SystemConfig.query.filter_by(key='price_per_gram').first():
        default_price = SystemConfig(key='price_per_gram', value='100')
        db.session.add(default_price)
        db.session.commit()


@app.route('/api/upload/logo', methods=['POST'])
def upload_logo():
    if 'logo' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    file = request.files['logo']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    if file and file.filename.lower().endswith('.png'):
        filename = 'resto_logo.png'
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        # Save to config automatically
        config = SystemConfig.query.filter_by(key='resto_logo').first()
        url = 'http://127.0.0.1:5000/static/uploads/' + filename + '?' + str(datetime.now().timestamp())
        if config:
            config.value = url
        else:
            config = SystemConfig(key='resto_logo', value=url)
            db.session.add(config)
        db.session.commit()
        
        return jsonify({'message': 'Logo uploaded successfully', 'url': url})
    return jsonify({'error': 'Only PNG files are allowed'}), 400

@app.route('/api/config', methods=['GET'])
def get_config():
    configs = SystemConfig.query.all()
    return jsonify({c.key: c.value for c in configs})

@app.route('/api/config', methods=['POST'])
def update_config():
    data = request.json
    for key, value in data.items():
        config = SystemConfig.query.filter_by(key=key).first()
        if config:
            config.value = str(value)
        else:
            config = SystemConfig(key=key, value=str(value))
            db.session.add(config)
    db.session.commit()
    return jsonify({"message": "Configuration updated"})

@app.route('/api/food-counters', methods=['GET'])
def get_counters():
    counters = FoodCounter.query.all()
    return jsonify([c.to_dict() for c in counters])

@app.route('/api/food-counters', methods=['POST'])
def add_counter():
    data = request.json
    counter_id = data.get('id')
    
    if counter_id:
        counter = FoodCounter.query.get(counter_id)
        if counter:
            counter.name = data.get('name', counter.name)
            counter.type = data.get('type', counter.type)
            counter.welcome_message = data.get('welcome_message', counter.welcome_message)
        else:
            counter = FoodCounter(id=counter_id, name=data['name'], type=data.get('type', 'SINGLE'), welcome_message=data.get('welcome_message'))
            db.session.add(counter)
    else:
        counter = FoodCounter(name=data['name'], type=data.get('type', 'SINGLE'), welcome_message=data.get('welcome_message'))
        db.session.add(counter)
    
    db.session.commit()
    return jsonify(counter.to_dict()), 201

@app.route('/api/counter/<int:id>/status', methods=['POST'])
def update_counter_status(id):
    data = request.json
    counter_statuses[id] = {
        "status": data.get('status', 'IDLE'),
        "tag": data.get('tag'),
        "info": data.get('info', '')
    }
    return jsonify({"message": "Status updated"})

@app.route('/api/counter/<int:id>/status', methods=['GET'])
def get_counter_status(id):
    status = counter_statuses.get(id, {"status": "IDLE", "tag": None, "info": "Counter not active"})
    counter = FoodCounter.query.get(id)
    if counter:
        status['name'] = counter.name
        status['welcome_message'] = counter.welcome_message
    return jsonify(status)

@app.route('/api/counter/<int:id>/reset', methods=['POST'])
def reset_counter(id):
    counter = FoodCounter.query.get_or_404(id)
    data = request.json
    command = 'RESET'
    if data and 'command' in data:
        command = data['command']
    
    counter.pending_command = command
    db.session.commit()
    return jsonify({"message": f"{command} command queued"})

@app.route('/api/counter/<int:id>/command', methods=['GET'])
def get_counter_command(id):
    counter = FoodCounter.query.get_or_404(id)
    command = counter.pending_command
    counter.pending_command = None
    db.session.commit()
    return jsonify({"command": command})

@app.route('/api/tags', methods=['GET'])
def get_tags():
    tags = RFIDTag.query.all()
    return jsonify([t.to_dict() for t in tags])

@app.route('/api/tags', methods=['POST'])
def add_tag():
    data = request.json
    tag = RFIDTag.query.get(data['id'])
    if tag:
        tag.name = data['name']
    else:
        tag = RFIDTag(id=data['id'], name=data['name'])
        db.session.add(tag)
    db.session.commit()
    return jsonify(tag.to_dict()), 201

@app.route('/api/tags/<id>', methods=['DELETE'])
def delete_tag(id):
    tag = RFIDTag.query.get_or_404(id)
    db.session.delete(tag)
    db.session.commit()
    return jsonify({"message": "Tag deleted"})

@app.route('/api/counter/<int:id>/foods', methods=['POST'])
def update_counter_foods(id):
    counter = FoodCounter.query.get_or_404(id)
    data = request.json # Expect { "foods": [{"name": "A", "price": 100, "port": 0}, ...] }
    
    # Clear existing foods
    for food in counter.foods:
        db.session.delete(food)
    
    for item in data.get('foods', []):
        food = Food(
            counter_id=id, 
            name=item['name'], 
            price_per_gram=item['price'],
            port_index=item.get('port', 0)
        )
        db.session.add(food)
    
    db.session.commit()
    return jsonify({"message": "Foods updated"})

@app.route('/api/transaction', methods=['POST'])
def create_transaction():
    data = request.json
    if not data or 'counter' not in data or 'tag' not in data or 'items' not in data:
        return jsonify({"error": "Missing required fields"}), 400
    
    enriched_items = []
    
    for item in data['items']:
        # If port_index is provided, use it for exact mapping
        port = item.get('port')
        if port is not None:
            food_item = Food.query.filter_by(counter_id=data['counter'], port_index=port).first()
        else:
            # Fallback to name-based if port is missing
            food_item = Food.query.filter_by(counter_id=data['counter'], name=item['type']).first()
        
        price = food_item.price_per_gram if food_item else 100.0
        name = food_item.name if food_item else item['type'] # Use DB name if possible
        
        enriched_items.append({
            "type": name,
            "weight": item['weight'],
            "price_per_gram": price,
            "subtotal": item['weight'] * price,
            "port": port
        })

    # Lookup Tag Name if available
    tag_info = RFIDTag.query.get(data['tag'])
    tag_name = tag_info.name if tag_info else "Unknown Tag"

    transaction = Transaction(
        counter_id=data['counter'],
        tag_id=data['tag'],
        items=enriched_items
    )
    db.session.add(transaction)
    db.session.commit()
    
    return jsonify({
        "message": "Transaction recorded", 
        "id": transaction.id,
        "tag_name": tag_name
    }), 201

@app.route('/api/reports/finance', methods=['GET'])
def get_finance_report():
    transactions = Transaction.query.all()
    total_income = 0
    daily_stats = {}
    item_stats = {} # { "item_name": { "weight": 0, "revenue": 0 } }
    counter_stats = {} # { counter_id: { "revenue": 0, "count": 0 } }
    
    for t in transactions:
        date = t.timestamp.strftime('%Y-%m-%d')
        t_total = 0
        
        # Counter aggregation
        c_id = str(t.counter_id)
        if c_id not in counter_stats:
            counter_stats[c_id] = {"revenue": 0, "count": 0}
        counter_stats[c_id]["count"] += 1
        
        for item in t.items:
            sub = item.get('subtotal', 0)
            t_total += sub
            
            # Item aggregation
            name = item.get('type', 'Unknown')
            if name not in item_stats:
                item_stats[name] = {"weight": 0, "revenue": 0}
            item_stats[name]["weight"] += item.get('weight', 0)
            item_stats[name]["revenue"] += sub
            
        total_income += t_total
        daily_stats[date] = daily_stats.get(date, 0) + t_total
        counter_stats[c_id]["revenue"] += t_total
        
    # Format top items
    top_items = sorted(
        [{"name": k, "weight": v["weight"], "revenue": v["revenue"]} for k, v in item_stats.items()],
        key=lambda x: x["revenue"],
        reverse=True
    )[:5]

    return jsonify({
        "total_income": total_income,
        "daily_stats": [{"date": d, "total": v} for d, v in daily_stats.items()],
        "total_transactions": len(transactions),
        "top_items": top_items,
        "counter_performance": counter_stats
    })

@app.route('/api/transactions', methods=['GET'])
def get_transactions():
    tag = request.args.get('tag')
    if tag:
        transactions = Transaction.query.filter_by(tag_id=tag).order_by(Transaction.timestamp.desc()).all()
    else:
        transactions = Transaction.query.order_by(Transaction.timestamp.desc()).limit(50).all()
    
    return jsonify([t.to_dict() for t in transactions])

@app.route('/api/error', methods=['POST'])
def log_error():
    data = request.json
    error = ErrorLog(
        counter_id=data.get('counter'),
        message=data.get('message', 'Unknown error')
    )
    db.session.add(error)
    db.session.commit()
    return jsonify({"message": "Error logged"}), 201

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
