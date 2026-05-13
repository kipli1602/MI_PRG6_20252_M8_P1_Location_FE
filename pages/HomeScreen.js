import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Button } from 'react-native';
import { useNavigation } from '@react-navigation/native';
// Gunakan useCameraPermissions dan komponen CameraView
import { CameraView, useCameraPermissions } from 'expo-camera';

export default function HomeScreen() {
  const navigation = useNavigation();

  const [permission, requestPermission] = useCameraPermissions();

  // State untuk menyimpan data hasil scan
  const [scannedData, setScannedData] = useState(null);

  // State untuk mengontrol apakah scanner aktif atau "terkunci" (setelah berhasil scan)
  const [isScanning, setIsScanning] = useState(true);

  const [isCheckedIn, setIsCheckedIn] = useState(false);

  const BASE_URL = "http://10.1.14.16:8080/api/presensi";
  //lanjut langkah 2

  //1.jika status permission masih loading
  if (!permission) {
    return (
      <View style={styles.container}>
        <Text>Memuat perizinan kamera...</Text>
      </View>
    );
  }

  //2. jika user beum memberikan izin atau menolak
  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.infoText}>
          Aplikasi butuh akses kamera untuk memindai QR Code Presensi Dosen!
        </Text>
        <TouchableOpacity
          style={styles.buttonRequest}
          onPress={requestPermission}
        >
          <Text style={styles.buttonText}>Aktifkan Kamera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  //lanjut langkah 3

  // 3. Fungsi saat QR Code terdeteksi kamera
  const handleBarCodeScanned = ({ type, data }) => {
    if (!isScanning) return;
    setIsScanning(false);

    try {
      const qrData = JSON.parse(data);
      setScannedData(qrData);

      Alert.alert(
        "QR Code Terdeteksi",
        `Mata Kuliah: ${qrData.kodeMk}\nPertemuan: ${qrData.pertemuanKe}\nRuangan: ${qrData.ruangan}\n\nLanjutkan Presensi (Check-In)?`,
        [
          {
            text: "Batal",
            onPress: () => {
              setIsScanning(true);
              setScannedData(null);
            },
            style: "cancel",
          },
          {
            text: "Ya, Check In",
            onPress: () => handleSubmitPresensi(qrData),
          },
        ]
      );
    } catch (error) {
      Alert.alert("QR Tidak Valid", "Pastikan Anda memindai QR Code Presensi Dosen.");
      setIsScanning(true);
    }
  };

  // 4. Fungsi kirim data ke API
  const handleSubmitPresensi = async (qrData) => {
    const payload = {
      kodeMk: qrData.kodeMk,
      nimMhs: "0325260031",
      pertemuanke: qrData.pertemuanke,
      date: new Date().toISOString().split('T')[0],
      jamPresensi: new Date().toLocaleTimeString('en-GB'),
      status: "Present",
      ruangan: qrData.ruangan,
    };

    try {
      const response = await fetch(BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (response.ok) {
        setIsCheckedIn(true);
        Alert.alert("Berhasil!", "Presensi sukses dicatat ke Database.", [
          { text: "Lihat Riwayat", onPress: () => navigation.navigate("HistoryTab") },
        ]);
      } else {
        Alert.alert("Gagal", result.message || "Terjadi kesalahan di server.");
      }
    } catch (error) {
      Alert.alert("Error Jaringan", "Pastikan IP Laptop benar dan API berjalan.");
      console.error(error);
    } finally {
      setIsScanning(true);
      setScannedData(null);
    }
  };

  // 5. Render UI
  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        onBarcodeScanned={isScanning ? handleBarCodeScanned : undefined}
        barCodeScannerSettings={{
          barCodeTypes: ["qr"],
        }}
      >
        <View style={styles.overlay}>
          <View style={styles.unfocusedContainer}></View>
          <View style={styles.focusedContainer}>
            <View style={styles.borderCornerTopLeft} />
            <View style={styles.borderCornerTopRight} />
            <View style={styles.borderCornerBottomLeft} />
            <View style={styles.borderCornerBottomRight} />
          </View>

          <View style={styles.unfocusedContainer}>
            <Text style={styles.scanText}>Arahkan Kamera ke QR Code Dosen</Text>
            {!isScanning && (
              <Button
                title="Scan Lagi"
                onPress={() => setIsScanning(true)}
                color="#fffc107"
              />
            )}
          </View>
        </View>
      </CameraView>
    </View>
  );
}

// 6. Styling kotak overlay scanner
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  infoText: {
    color: 'white',
    textAlign: 'center',
    margin: 30,
    fontSize: 16,
  },
  buttonRequest: {
    backgroundColor: '#0056b3',
    padding: 15,
    borderRadius: 10,
    alignSelf: 'center',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  unfocusedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  focusedContainer: {
    width: 250,
    height: 250,
    alignSelf: 'center',
    backgroundColor: 'transparent',
    position: 'relative',
  },
  scanText: {
    color: 'white',
    fontSize: 16,
    marginTop: 20,
    fontWeight: 'bold',
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 10,
    borderRadius: 5,
  },
  borderCornerTopLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 40,
    height: 40,
    borderTopWidth: 5,
    borderLeftWidth: 5,
    borderColor: '#007bff',
  },
  borderCornerTopRight: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 40,
    height: 40,
    borderTopWidth: 5,
    borderRightWidth: 5,
    borderColor: '#007bff',
  },
  borderCornerBottomLeft: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 40,
    height: 40,
    borderBottomWidth: 5,
    borderLeftWidth: 5,
    borderColor: '#007bff',
  },
  borderCornerBottomRight: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 40,
    height: 40,
    borderBottomWidth: 5,
    borderRightWidth: 5,
    borderColor: '#007bff',
  },
});
