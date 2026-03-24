import React from "react";
import { Box, Grid, Paper, Typography } from "@mui/material";

const Dashboard = () => {
  return (
    <Box sx={{ p: 3 , }}>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>
      <Grid container spacing={3}>
        {/* بطاقة الإحصائيات 1 */}
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            elevation={3}
            sx={{
              p: 2,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <Typography variant="h6">Total Contracts</Typography>
            <Typography variant="h4" color="primary">
              00
            </Typography>
          </Paper>
        </Grid>

        {/* بطاقة الإحصائيات 2 */}
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            elevation={3}
            sx={{
              p: 2,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <Typography variant="h6">Active Tenants</Typography>
            <Typography variant="h4" color="secondary">
              00
            </Typography>
          </Paper>
        </Grid>

        {/* بطاقة الإحصائيات 3 */}
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            elevation={3}
            sx={{
              p: 2,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <Typography variant="h6">Available Offices</Typography>
            <Typography variant="h4" color="error">
              00
            </Typography>
          </Paper>
        </Grid>

        {/* بطاقة الإحصائيات 4 */}
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            elevation={3}
            sx={{
              p: 2,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <Typography variant="h6">Revenue (This Month)</Typography>
            <Typography variant="h4" color="success">
              $00,000
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* قسم الرسوم البيانية */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h5" gutterBottom>
          Overview
        </Typography>
        <Paper elevation={3} sx={{ p: 2 }}>
          {/* هنا يمكن إضافة مكتبة رسوم بيانية مثل Chart.js أو Recharts */}
          <Typography variant="body1" textAlign="center">
            Chart or data visualization will go here.
          </Typography>
        </Paper>
      </Box>
    </Box>
  );
};

export default Dashboard;
