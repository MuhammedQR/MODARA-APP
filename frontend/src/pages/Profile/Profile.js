// import React, { useState, useEffect } from "react";
// import {
//   Box,
//   Typography,
//   TextField,
//   Button,
//   Snackbar,
//   Alert,
//   CircularProgress,
// } from "@mui/material";
// import { getUserProfile, updateUserProfile } from "../services/userService";

// const Profile = () => {
//   const [userData, setUserData] = useState({
//     name: "",
//     email: "",
//     password: "",
//     confirmPassword: "",
//   });
//   const [isLoading, setIsLoading] = useState(false);
//   const [snackbarOpen, setSnackbarOpen] = useState(false);
//   const [snackbarMessage, setSnackbarMessage] = useState("");
//   const [snackbarSeverity, setSnackbarSeverity] = useState("success");

//   useEffect(() => {
//     const fetchProfile = async () => {
//       try {
//         const data = await getUserProfile();
//         setUserData({
//           ...userData,
//           name: data.name,
//           email: data.email,
//         });
//       } catch (error) {
//         console.error("Error fetching profile:", error.message);
//       }
//     };

//     fetchProfile();
//   });

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setUserData({ ...userData, [name]: value });
//   };

//   const handleSnackbarClose = () => setSnackbarOpen(false);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (userData.password && userData.password !== userData.confirmPassword) {
//       setSnackbarMessage("Passwords do not match");
//       setSnackbarSeverity("error");
//       setSnackbarOpen(true);
//       return;
//     }

//     setIsLoading(true);
//     try {
//       await updateUserProfile({
//         name: userData.name,
//         email: userData.email,
//         password: userData.password || undefined, // لا ترسل كلمة المرور إذا لم يتم تغييرها
//       });

//       setSnackbarMessage("Profile updated successfully!");
//       setSnackbarSeverity("success");
//     } catch (error) {
//       setSnackbarMessage(error.message || "Failed to update profile");
//       setSnackbarSeverity("error");
//     } finally {
//       setIsLoading(false);
//       setSnackbarOpen(true);
//     }
//   };

//   return (
//     <Box
//       sx={{
//         display: "flex",
//         flexDirection: "column",
//         alignItems: "center",
//         justifyContent: "center",
//         minHeight: "80vh",
//         padding: "20px",
//       }}
//     >
//       <Typography variant="h4" gutterBottom>
//         Your Profile
//       </Typography>
//       <form onSubmit={handleSubmit} style={{ width: "100%", maxWidth: "400px" }}>
//         <TextField
//           label="Name"
//           name="name"
//           value={userData.name}
//           onChange={handleChange}
//           fullWidth
//           margin="normal"
//         />
//         <TextField
//           label="Email"
//           name="email"
//           type="email"
//           value={userData.email}
//           onChange={handleChange}
//           fullWidth
//           margin="normal"
//         />
//         <TextField
//           label="Password"
//           name="password"
//           type="password"
//           value={userData.password}
//           onChange={handleChange}
//           fullWidth
//           margin="normal"
//           placeholder="Leave empty to keep current password"
//         />
//         <TextField
//           label="Confirm Password"
//           name="confirmPassword"
//           type="password"
//           value={userData.confirmPassword}
//           onChange={handleChange}
//           fullWidth
//           margin="normal"
//         />
//         <Box sx={{ position: "relative", marginTop: "20px" }}>
//           <Button
//             type="submit"
//             variant="contained"
//             color="primary"
//             fullWidth
//             disabled={isLoading}
//           >
//             Save Changes
//           </Button>
//           {isLoading && (
//             <CircularProgress
//               size={24}
//               sx={{
//                 position: "absolute",
//                 top: "50%",
//                 left: "50%",
//                 transform: "translate(-50%, -50%)",
//               }}
//             />
//           )}
//         </Box>
//       </form>

//       {/* Snackbar للإشعارات */}
//       <Snackbar
//         open={snackbarOpen}
//         autoHideDuration={3000}
//         onClose={handleSnackbarClose}
//         anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
//       >
//         <Alert
//           onClose={handleSnackbarClose}
//           severity={snackbarSeverity}
//           sx={{ width: "100%" }}
//         >
//           {snackbarMessage}
//         </Alert>
//       </Snackbar>
//     </Box>
//   );
// };

// export default Profile;
