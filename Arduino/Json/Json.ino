#include "secrets.h"
#include <Firebase.h>
#include <ArduinoJson.h>
#include <Servo.h>
#include <DHT.h>

Servo myservo;
/* Use the following instance for Test Mode (No Authentication) */
Firebase fb(REFERENCE_URL);

#define trigPin D7
#define echoPin D8

#define redPin D1
#define greenPin D2
#define bluePin D3

#define DHTPIN D5  // pin data DHT11
#define DHTTYPE DHT11

DHT dht(DHTPIN, DHTTYPE);
#define FLAME_PIN D4
int lastStatus = -1;

void checkFlame() {
  int count = 0;

  // 🔥 sampling biar stabil
  for (int i = 0; i < 5; i++) {
    if (digitalRead(FLAME_PIN) == HIGH) {  // sesuaikan kalau kebalik
      count++;
    }
    delay(10);
  }

  int status;

  if (count >= 4) {
    status = 1;  // api
  } else if (count <= 1) {
    status = 0;  // aman (harus benar-benar hilang)
  } else {
    status = lastStatus;  // kondisi abu-abu, jangan berubah
  }

  // 🔥 ANTI SPAM
  if (status != lastStatus) {

    StaticJsonDocument<255> doc;
    doc["value"] = status;

    String output;
    serializeJson(doc, output);

    Serial.print("Kirim JSON: ");
    Serial.println(output);

    int responseCode = fb.setJson("Flame", output);

    Serial.print("Response Firebase: ");
    Serial.println(responseCode);

    lastStatus = status;
  }
}

void sendDHTToFirebase() {
  float temperature = dht.readTemperature();
  float humidity = dht.readHumidity();

  // 🔴 Validasi (WAJIB untuk DHT)
  if (isnan(temperature) || isnan(humidity)) {
    Serial.println("Gagal membaca DHT11");
    return;
  }

  Serial.print("Suhu: ");
  Serial.print(temperature);
  Serial.print(" °C | Humidity: ");
  Serial.print(humidity);
  Serial.println(" %");

  StaticJsonDocument<255> doc;

  doc["temperature"] = temperature;
  doc["humidity"] = humidity;

  String output;
  serializeJson(doc, output);

  int responseCode = fb.setJson("DHT", output);

  Serial.print("Kirim DHT - Response: ");
  Serial.println(responseCode);
}

void controlServoFromFirebase() {
  String input;
  int responseCode = fb.getJson("Servo", input);

  Serial.print("Get Servo - Response Code: ");
  Serial.println(responseCode);

  if (responseCode != 200) {
    Serial.println("Gagal ambil data servo");
    return;
  }

  StaticJsonDocument<128> doc;

  DeserializationError error = deserializeJson(doc, input);

  if (error) {
    Serial.print("deserializeJson() failed: ");
    Serial.println(error.c_str());
    return;
  }

  int angle = doc["angle"];

  Serial.print("Servo Angle: ");
  Serial.println(angle);

  // Validasi biar aman
  angle = constrain(angle, 0, 180);

  myservo.write(angle);
}


long readDistanceCM() {
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);

  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);

  long duration = pulseIn(echoPin, HIGH);

  // Konversi ke cm
  long distance = duration * 0.034 / 2;

  return distance;
}

void sendDistanceToFirebase(long jarak) {
  StaticJsonDocument<255> doc;

  doc["value"] = jarak;

  String output;
  serializeJson(doc, output);

  int responseCode = fb.setJson("Jarak", output);

  Serial.print("Kirim jarak - Response: ");
  Serial.println(responseCode);
}

void setColorFromHex(String hex) {
  // Hapus tanda '#' kalau ada
  if (hex[0] == '#') {
    hex = hex.substring(1);
  }

  // Ambil nilai R, G, B dari HEX
  int r = strtol(hex.substring(0, 2).c_str(), NULL, 16);
  int g = strtol(hex.substring(2, 4).c_str(), NULL, 16);
  int b = strtol(hex.substring(4, 6).c_str(), NULL, 16);

  // Karena kamu pakai COMMON CATHODE → langsung pakai nilai asli
  analogWrite(redPin, r);
  analogWrite(greenPin, g);
  analogWrite(bluePin, b);
}

void setup() {
  Serial.begin(115200);
  pinMode(D1, OUTPUT);
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);
  pinMode(FLAME_PIN, INPUT);

  myservo.attach(D6);
  dht.begin();
// Board-specific initialization
#if !defined(ARDUINO_UNOWIFIR4)
  WiFi.mode(WIFI_STA);
#else
  pinMode(LED_BUILTIN, OUTPUT);
  digitalWrite(LED_BUILTIN, LOW);
#endif

  WiFi.disconnect();
  delay(1000);

  /* Connect to WiFi */
  Serial.println();
  Serial.println();
  Serial.print("Connecting to: ");
  Serial.println(WIFI_SSID);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  while (WiFi.status() != WL_CONNECTED) {
    Serial.print("-");
    delay(500);
  }

  Serial.println();
  Serial.println("WiFi Connected");
  Serial.println();

// Turn on built-in LED for UNO R4 WiFi
#if defined(ARDUINO_UNOWIFIR4)
  digitalWrite(LED_BUILTIN, HIGH);
#endif

  /* ===== JSON SERIALIZATION: CREATE AND SEND DATA ===== */

  Serial.println("Creating JSON data...");

  /*
      For guidance on serialization and deserialization, visit:
      https://arduinojson.org/v7/assistant/
    */

  // Create a JSON document to hold the output data
  StaticJsonDocument<255> docOutputLed;

  // Add various data types to the JSON document
  docOutputLed["codeHex"] = 0;

  // Create a string to hold the serialized JSON data
  String output;

  // Serialize the JSON document to a string
  serializeJson(docOutputLed, output);

  Serial.println("JSON data created:");
  Serial.println(output);
  Serial.println();

  // Set the serialized JSON data in Firebase
  Serial.println("Sending JSON to Firebase...");
  int responseCode = fb.setJson("Led", output);
  Serial.print("Set JSON - Response Code: ");
  Serial.println(responseCode);

  if (responseCode == 200) {
    Serial.println("JSON data successfully sent to Firebase!");
  } else {
    Serial.println("Failed to send JSON data to Firebase!");
    Serial.print("Response code ");
    Serial.print(responseCode);
    Serial.println(" indicates an error occurred.");
    return;  // Exit if we can't send data
  }

  Serial.println();
}

void loop() {
  Serial.println("Retrieving JSON from Firebase...");

  // Retrieve the serialized JSON data from Firebase
  String input;
  int responseCode = fb.getJson("Led", input);
  Serial.print("Get JSON - Response Code: ");
  Serial.println(responseCode);

  // Check if the retrieval was successful
  if (responseCode != 200) {
    Serial.println("Could not retrieve data from Firebase");
    Serial.print("Response code ");
    Serial.print(responseCode);
    Serial.println(" indicates an error occurred.");
    Serial.println("This might be due to:");
    Serial.println("- Network connectivity issues");
    Serial.println("- Incorrect Firebase URL or path");
    Serial.println("- Authentication problems");
    return;
  }

  Serial.println("JSON data retrieved:");
  Serial.println(input);
  Serial.println();

  // Create a JSON document to hold the deserialized data
  StaticJsonDocument<255> docInputLed;

  // Deserialize the JSON string into the JSON document
  DeserializationError error = deserializeJson(docInputLed, input);

  if (error) {
    Serial.print("deserializeJson() failed: ");
    Serial.println(error.c_str());
    return;
  }

  Serial.println("Parsing JSON data...");

  // Extract the values from the deserialized JSON document

  long jarak = readDistanceCM();

  Serial.print("jarak");
  Serial.println(jarak);

  String hexLampu = docInputLed["codeHex"];  // "Hello World!"
  setColorFromHex(hexLampu);
  sendDistanceToFirebase(jarak);
  controlServoFromFirebase();
  sendDHTToFirebase();
  checkFlame();

  delay(2000);
}  