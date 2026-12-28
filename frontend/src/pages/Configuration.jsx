import React from "react";
import Layout from "../components/Layout";

const Configuration = () => {
  return (
    <Layout>
      <div className="container-fluid px-0">
        <div className="mb-4">
          <h2 className="fw-bold mb-1">Configuration</h2>
          <p className="text-muted mb-0">
            Manage workspace settings and preferences for Traker CRM.
          </p>
        </div>

        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body text-center py-5 px-4">
            <div
              className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
              style={{
                width: "64px",
                height: "64px",
                background: "#eef4fc",
                color: "#103765",
              }}
            >
              <i className="bi bi-gear fs-3"></i>
            </div>
            <h4 className="fw-bold mb-2">Coming soon</h4>
            <p className="text-muted mb-0">
              Configuration options will be available here once ready.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Configuration;
