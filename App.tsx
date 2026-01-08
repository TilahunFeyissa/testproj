import React, { useEffect, useRef, useState } from 'react';
import {
  Image,
  StatusBar,
  StyleSheet,
  useColorScheme,
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
} from 'react-native-vision-camera';

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');

  const camera = useRef<Camera>(null);

  const [isActive, setIsActive] = useState(true);
  const [photoPath, setPhotoPath] = useState<string | null>(null);

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission, requestPermission]);

  if (!hasPermission) {
    return (
      <View style={styles.center}>
        <Text style={styles.permissionText}>Camera permission is required</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Enable Camera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={styles.center}>
        <Text>Loading camera...</Text>
      </View>
    );
  }

  const onTakePicture = async () => {
    if (!camera.current) return;

    try {
      const photo = await camera.current.takePhoto({
        enableShutterSound: false,
      });

      setIsActive(false);
      setPhotoPath(`file://${photo.path}`);
    } catch (e) {
      console.error('Failed to take photo', e);
    }
  };

  const onRetake = () => {
    setPhotoPath(null);
    setIsActive(true);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

      {/* CAMERA VIEW */}
      {photoPath === null ? (
        <>
          <Camera
            ref={camera}
            style={StyleSheet.absoluteFill}
            device={device}
            isActive={isActive}
            photo
            video={false}
            audio={false}
          />

          {/* CAPTURE BUTTON */}
          <View style={styles.bottomControls}>
            <TouchableOpacity
              onPress={onTakePicture}
              style={styles.captureButton}
            >
              <View style={styles.captureButtonInner} />
            </TouchableOpacity>
          </View>

          {/* OVERLAY ICON */}
          <View style={styles.overlay}>
            <Image
              source={require('./assets/images/user.png')}
              style={styles.overlayImage}
            />
          </View>
        </>
      ) : (
        /* PREVIEW */
        <>
          <Image
            source={{ uri: photoPath }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
          />

          <View style={styles.previewControls}>
            <TouchableOpacity style={styles.previewButton} onPress={onRetake}>
              <Text style={styles.previewText}>Retake</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.previewButtonPrimary}>
              <Text style={styles.previewTextPrimary}>Use Photo</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
}

export default App;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  permissionText: {
    fontSize: 16,
    marginBottom: 12,
  },

  button: {
    backgroundColor: '#000',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 6,
  },

  buttonText: {
    color: '#fff',
    fontSize: 16,
  },

  bottomControls: {
    position: 'absolute',
    bottom: 50,
    width: '100%',
    alignItems: 'center',
  },

  captureButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
  },

  overlay: {
    position: 'absolute',
    bottom: 40,
    right: 20,
  },

  overlayImage: {
    width: 64,
    height: 64,
  },

  previewControls: {
    position: 'absolute',
    bottom: 40,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
  },

  previewButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },

  previewText: {
    color: '#fff',
    fontSize: 16,
  },

  previewButtonPrimary: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    backgroundColor: '#fff',
  },

  previewTextPrimary: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
});
