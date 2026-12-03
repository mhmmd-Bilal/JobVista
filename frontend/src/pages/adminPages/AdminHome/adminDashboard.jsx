import React, { useEffect, useState } from "react";
import AdminNavbar from "../../../components/adminComponents/Navbar/adminNavbar";
import { useAdminLoadDashboardMutation } from "../../../redux/adminSlices/adminApiSlice";
import PieChartUi from "../../../components/adminComponents/MonthChart";
import "bootstrap/dist/css/bootstrap.min.css";
import Loader from "../../../components/Loader";
import MainChartui from "../../../components/adminComponents/MainChart";

import { AdminPage } from "../../../components/adminComponents/Navbar/adminNavbar";
import { SERIES } from "../../../components/adminComponents/chartColors";
function AdminDashboard() {
  const [AdminLoadDashboard] = useAdminLoadDashboardMutation();
  const [details, setDetails] = useState();
  const [currentMonthDetails, setCurrentMonthDetails] = useState();
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [monthAllowed, setMonthAllowed] = useState(true);
  const [monthLoading, setMonthLoading] = useState(false);

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const fetchDetails = async (month) => {
    try {
      const responseData = await AdminLoadDashboard().unwrap();
      setDetails(responseData);

      const filteredDetails = {
        users: responseData.users.filter((user) => {
          const userDate = new Date(user.createdAt);
          return userDate.getMonth() === month;
        }),
        recruiters: responseData.recruiters.filter((recruiter) => {
          const recruiterDate = new Date(recruiter.createdAt);
          return recruiterDate.getMonth() === month;
        }),
        posts: responseData.posts.filter((post) => {
          const postDate = new Date(post.createdAt);
          return postDate.getMonth() === month;
        }),
        jobs: responseData.jobs.filter((job) => {
          const jobDate = new Date(job.createdAt);
          return jobDate.getMonth() === month;
        }),
      };
      setCurrentMonthDetails(filteredDetails);
      // Show the chart if anything happened that month, not only when every category is non-empty.
      if (Object.values(filteredDetails).some((list) => list.length > 0)) {
        setMonthAllowed(true);
        setMonthLoading(false);
      } else {
        setMonthLoading(false);
        setMonthAllowed(false);
      }
      setIsLoading(false);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchDetails(selectedMonth);
  }, [selectedMonth]);

  const handleMonthChange = (e) => {
    setMonthLoading(true);
    setSelectedMonth(parseInt(e.target.value));
  };

  const card = "tw-rounded-2xl tw-border tw-border-solid tw-border-rule tw-bg-white";

  return (
    <>
      <AdminNavbar />
      <AdminPage title="Overview" subtitle="How JobVista is growing.">
        {isLoading ? (
          <Loader />
        ) : (
          <div className="tw-space-y-5">
            <ul className="tw-m-0 tw-grid tw-list-none tw-grid-cols-2 tw-gap-4 tw-p-0 lg:tw-grid-cols-4">
              {SERIES.map((s) => (
                <li key={s.key} className={`${card} tw-p-5`}>
                  <p className="tw-m-0 tw-flex tw-items-center tw-gap-2 tw-text-sm tw-font-medium tw-text-ink-soft">
                    <span className="tw-h-2.5 tw-w-2.5 tw-rounded-full" style={{ background: s.color }} aria-hidden="true" />
                    Total {s.label.toLowerCase()}
                  </p>
                  <p className="tw-m-0 tw-mt-3 tw-font-serif tw-text-4xl tw-font-medium tw-leading-none tw-text-ink">{details?.[s.key]?.length ?? 0}</p>
                </li>
              ))}
            </ul>

            <section className={`${card} tw-p-6`}>
              <h2 className="tw-m-0 tw-font-sans tw-text-base tw-font-semibold">Activity by month</h2>
              <p className="tw-m-0 tw-mt-1 tw-text-sm tw-text-ink-soft">New sign-ups, posts and jobs created each month.</p>
              <div className="tw-mt-4">
                <MainChartui details={details} />
              </div>
            </section>

            <section className={`${card} tw-p-6`}>
              <div className="tw-flex tw-flex-wrap tw-items-center tw-justify-between tw-gap-3">
                <div>
                  <h2 className="tw-m-0 tw-font-sans tw-text-base tw-font-semibold">Month in detail</h2>
                  <p className="tw-m-0 tw-mt-1 tw-text-sm tw-text-ink-soft">What happened in {monthNames[selectedMonth]}.</p>
                </div>
                <label className="tw-flex tw-items-center tw-gap-2 tw-text-sm tw-text-ink-soft">
                  Month
                  <select
                    value={selectedMonth}
                    onChange={handleMonthChange}
                    className="tw-cursor-pointer tw-rounded-lg tw-border tw-border-solid tw-border-rule tw-bg-white tw-px-3 tw-py-2 tw-text-sm tw-font-medium tw-text-ink tw-outline-none focus:tw-border-forest"
                  >
                    {monthNames.map((month, index) => (
                      <option key={month} value={index}>
                        {month}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {monthLoading ? (
                <Loader />
              ) : (
                <div className="tw-mt-6 tw-grid tw-items-center tw-gap-8 md:tw-grid-cols-2">
                  {monthAllowed ? (
                    <PieChartUi details={currentMonthDetails} />
                  ) : (
                    <p className="tw-m-0 tw-py-16 tw-text-center tw-text-sm tw-text-ink-faint">No activity in {monthNames[selectedMonth]}.</p>
                  )}
                  <ul className="tw-m-0 tw-list-none tw-divide-y tw-divide-solid tw-divide-rule tw-p-0">
                    {SERIES.map((s) => (
                      <li key={s.key} className="tw-flex tw-items-center tw-justify-between tw-py-3">
                        <span className="tw-flex tw-items-center tw-gap-3 tw-text-sm tw-text-ink">
                          <span className="tw-h-3 tw-w-3 tw-rounded-sm" style={{ background: s.color }} aria-hidden="true" />
                          {s.label}
                        </span>
                        <span className="tw-font-serif tw-text-2xl tw-font-medium tw-text-ink">{currentMonthDetails?.[s.key]?.length ?? 0}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          </div>
        )}
      </AdminPage>
    </>
  );
}

export default AdminDashboard;
