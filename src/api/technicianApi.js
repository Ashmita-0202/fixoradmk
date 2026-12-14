import axiosInstance from "./axiosInstance";

export const getMyJobs = () =>
  axiosInstance.get("/technicians/me/bookings");