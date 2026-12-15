from flask import Flask, request, jsonify
from flask_cors import CORS
from config import students
from bson import ObjectId


app = Flask(__name__)
CORS(app)

@app.route("/")
def home():
    return {"message": "Student Performance Analyzer Backend Running Successfully"}

@app.route("/add_student", methods=["POST"])
def add_student():
    data = request.json
    print("Received Data:", data)

    result = students.insert_one(data)
    print("Inserted ID:", result.inserted_id)

    return jsonify({"message": "Student added successfully!"})
@app.route("/students", methods=["GET"])
def get_students():
    all_students = []

    for student in students.find():
        student["_id"] = str(student["_id"])
        all_students.append(student)

    return jsonify(all_students)
@app.route("/students/<id>", methods=["DELETE"])
def delete_student(id):
    students.delete_one({"_id": ObjectId(id)})
    return jsonify({"message": "Student deleted successfully"})

@app.route("/students/<id>", methods=["PUT"])
def update_student(id):
    data = request.json
    students.update_one(
        {"_id": ObjectId(id)},
        {"$set": data}
    )
    return jsonify({"message": "Student updated successfully"})
if __name__ == "__main__":
    app.run(debug=True)