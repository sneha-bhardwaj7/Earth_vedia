import { useState, useEffect } from 'react';
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { app, db } from "../config/firebase";
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { FcGoogle } from "react-icons/fc";
import { FaFacebookF, FaTwitter } from "react-icons/fa";

export default function LoginPage() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState(null);
  const navigate = useNavigate();
  const auth = getAuth(app);
  //const { phoneNumber, setPhoneNumber } = useAuth(); // Get phoneNumber from context

  useEffect(() => {
    // Initialize reCAPTCHA
    window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
      'size': 'invisible',
      'callback': () => {
        // reCAPTCHA solved, allow sendOTP
      }
    });
  }, [auth]);

  const formatPhoneNumber = (number) => {
    if (!number || number.length < 10) return number;
    return `${number.slice(0, 5)}-${number.slice(5)}`;
  };

  const sendOTP = async () => {
    if (!phoneNumber || phoneNumber.length !== 10) {
      toast.error('Please enter a valid 10-digit phone number');
      return;
    }

    setIsLoading(true);
    const formattedPhoneNumber = `+91${phoneNumber}`;
    const appVerifier = window.recaptchaVerifier;

    try {
      const result = await signInWithPhoneNumber(auth, formattedPhoneNumber, appVerifier);
      setConfirmationResult(result);
      setIsOtpSent(true);
      toast.success('OTP sent successfully!');
      
      // Save phone number to localStorage
      localStorage.setItem('mobileNumber', phoneNumber);
      
    } catch (error) {
      console.error('Error sending OTP:', error);
      toast.error('Failed to send OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const saveFormData = async (uid, formData) => {
    try {
      const timestampNow = new Date().toISOString();
      const userRef = doc(db, 'user', uid);
      const docSnapshot = await getDoc(userRef);

      let dataToSave = {
        ...formData,
        number: phoneNumber,
        updatedDate: timestampNow,
        role: 'user'
      };

      if (!docSnapshot.exists()) {
        dataToSave.createdDate = timestampNow;
      }

      await setDoc(userRef, dataToSave, { merge: true });
      console.log('User data saved/updated successfully');
      toast.success('User data saved successfully!');
    } catch (error) {
      console.error('Error saving user data:', error);
      toast.error('Failed to save user data!');
    }
  };

  const verifyOTP = async () => {
    if (!otp || otp.length !== 6) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }

    setIsLoading(true);
    
    try {
      const userCredential = await confirmationResult.confirm(otp);
      const user = userCredential.user;
      
      toast.success('Successfully logged in!');
      
      // Prepare form data
      const formData = {
        timestamp: new Date().toISOString(),
        // Add any additional form data you want to save
      };

      // Check if user exists and save data
      await checkAndHandleUser(user.uid, formData);
      
      // Navigate to home page
      navigate('/');
      
    } catch (error) {
      console.error('Error verifying OTP:', error);
      toast.error('Failed to verify OTP. Please enter the correct OTP.');
    } finally {
      setIsLoading(false);
    }
  };

  const checkAndHandleUser = async (uid, formData) => {
    try {
      const userRef = doc(db, 'user', uid);
      const docSnapshot = await getDoc(userRef);

      if (docSnapshot.exists()) {
        // User exists - update data
        await saveFormData(uid, formData);
        syncCartWithLocalStorage(uid);
      } else {
        // New user - create document
        await saveFormData(uid, formData);
        toast.success('New user created and logged in!');
        syncCartWithLocalStorage(uid);
      }
    } catch (error) {
      console.error('Error checking user:', error);
      toast.error('Error checking user data!');
    }
  };

  const syncCartWithLocalStorage = (uid) => {
    // Implement your cart syncing logic here
    // Check Firestore for existing cart data and merge with localStorage if needed
    console.log('Syncing cart for user:', uid);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-4">
      {isLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-orange-500"></div>
        </div>
      )}
      
      <div className="max-w-sm w-full space-y-6">
        <h2 className="text-2xl font-bold text-black text-center">
          {isOtpSent ? 'Enter OTP' : 'Sign in your account'}
        </h2>

        {!isOtpSent ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
              <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                <span className="px-3 bg-gray-100 text-gray-500">+91</span>
                <input
                  type="text"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                  placeholder="ex: 0123456789"
                  maxLength={10}
                  className="w-full px-4 py-3 focus:outline-none text-sm"
                />
              </div>
            </div>

            <div id="recaptcha-container"></div>

            <p className="text-sm text-gray-500 text-center">
              By continuing, I agree to the{' '}
              <a href="#" className="font-medium text-orange-600">Terms of Use</a> &{' '}
              <a href="#" className="font-medium text-orange-600">Privacy Policy</a>
            </p>

            <button 
              onClick={sendOTP}
              className="w-full bg-orange-600 text-white font-semibold py-3 rounded-lg hover:bg-orange-700 transition"
            >
              CONTINUE
            </button>

            <p className="text-sm text-center text-gray-600">
              Have trouble logging in?{' '}
              <a href="#" className="font-medium text-black hover:underline">Get help</a>
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-gray-500 text-center">
              We've sent a 6-digit OTP to your registered mobile number
            </p>

            <div className="text-lg font-medium text-gray-800 text-center">
              +91 {formatPhoneNumber(phoneNumber)}
            </div>

            <div className="flex justify-center space-x-2">
              {[...Array(6)].map((_, i) => (
                <input
                  key={i}
                  type="text"
                  maxLength={1}
                  value={otp[i] || ''}
                  onChange={(e) => {
                    const newOtp = otp.split('');
                    newOtp[i] = e.target.value;
                    setOtp(newOtp.join(''));
                    
                    // Auto-focus next input
                    if (e.target.value && i < 5) {
                      document.getElementById(`otp-${i+1}`)?.focus();
                    }
                  }}
                  id={`otp-${i}`}
                  className="w-12 h-12 text-center border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              ))}
            </div>

            <button 
              onClick={verifyOTP}
              className="w-full bg-orange-600 text-white font-semibold py-3 rounded-lg hover:bg-orange-700 transition"
            >
              VERIFY OTP
            </button>

            <p className="text-sm text-center text-gray-600">
              Didn't receive the OTP?{' '}
              <button 
                onClick={sendOTP}
                className="font-medium text-orange-600 hover:underline"
              >
                Resend
              </button>
            </p>
          </div>
        )}

        {!isOtpSent && (
          <>
            <div className="text-center text-sm text-gray-500">or sign in with</div>

            <div className="flex justify-center gap-4">
              <button className="w-12 h-12 flex items-center justify-center rounded-md bg-gray-100 hover:bg-gray-200">
                <FcGoogle className="text-xl" />
              </button>
              <button className="w-12 h-12 flex items-center justify-center rounded-md bg-gray-100 hover:bg-gray-200">
                <FaFacebookF className="text-blue-600 text-xl" />
              </button>
              <button className="w-12 h-12 flex items-center justify-center rounded-md bg-gray-100 hover:bg-gray-200">
                <FaTwitter className="text-sky-500 text-xl" />
              </button>
            </div>

            <p className="text-sm text-center text-gray-600">
              Don't have an account?{' '}
              <a href="#" className="font-medium text-black hover:underline">
                SIGN UP
              </a>
            </p>
          </>
        )}
      </div>
    </div>
  );
}