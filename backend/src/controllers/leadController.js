import {
  createLeadModel,
  getAllLeadsModel,
  getAssignedLeadsModel,
  getLeadByIdModel,
  getAssignedLeadByIdModel,
  updateLeadModel,
  deleteLeadModel,
} from "../models/leadModel.js";

import { createCustomerFromLeadModel } from "../models/customerModel.js";

// CREATE LEAD - ADMIN ONLY
export const createLead = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      company,
      city,
      source,
      notes,
      assignedTo,
    } = req.body;

    if (!name || !phone) {
      return res.status(400).json({
        message: "Name and Phone are required",
      });
    }

    const leadId = await createLeadModel({
      name,
      email,
      phone,
      company,
      city,
      source,
      notes,
      assignedTo: assignedTo || null,
    });

    const lead = await getLeadByIdModel(leadId);

    return res.status(201).json({
      message: "Lead created successfully",
      lead,
    });

  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// GET ALL / ASSIGNED LEADS
export const getLeads = async (req, res) => {
  try {
    let leads;

    if (req.user.role === "admin") {
      leads = await getAllLeadsModel();
    } else if (req.user.role === "employee") {
      leads = await getAssignedLeadsModel(req.user.id);
    } else {
      return res.status(403).json({
        message: "Access denied.",
      });
    }

    return res.status(200).json({
      message: "Leads fetched successfully",
      totalLeads: leads.length,
      leads,
    });

  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// GET SINGLE LEAD
export const getLeadById = async (req, res) => {
  try {
    let lead;

    if (req.user.role === "admin") {
      lead = await getLeadByIdModel(req.params.id);
    } else if (req.user.role === "employee") {
      lead = await getAssignedLeadByIdModel(
        req.params.id,
        req.user.id
      );
    } else {
      return res.status(403).json({
        message: "Access denied.",
      });
    }

    if (!lead) {
      return res.status(404).json({
        message: "Lead not found or not assigned to you",
      });
    }

    return res.status(200).json({
      message: "Lead fetched successfully",
      lead,
    });

  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// UPDATE LEAD - ADMIN / OWN ASSIGNED EMPLOYEE
export const updateLead = async (req, res) => {
  try {
    const leadId = req.params.id;
    const role = req.user.role;

    let existingLead;

    if (role === "admin") {
      existingLead = await getLeadByIdModel(leadId);
    } else if (role === "employee") {
      existingLead = await getAssignedLeadByIdModel(
        leadId,
        req.user.id
      );
    } else {
      return res.status(403).json({
        message: "Access denied.",
      });
    }

    if (!existingLead) {
      return res.status(404).json({
        message: "Lead not found or not assigned to you",
      });
    }

    // Employee cannot change lead assignment
    const updateData = { ...req.body };

    if (role === "employee") {
      delete updateData.assignedTo;
    }

    const lead = await updateLeadModel(
      leadId,
      updateData
    );

    let customerCreated = false;

    if (
      updateData.status === "Converted" &&
      existingLead.status !== "Converted"
    ) {
      const customerId = await createCustomerFromLeadModel(
        leadId
      );

      customerCreated = customerId > 0;
    }

    return res.status(200).json({
      message: customerCreated
        ? "Lead converted and Customer created successfully"
        : "Lead updated successfully",
      lead,
      customerCreated,
    });

  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// DELETE LEAD - ADMIN / OWN ASSIGNED EMPLOYEE
export const deleteLead = async (req, res) => {
  try {
    const leadId = req.params.id;
    const role = req.user.role;

    let existingLead;

    if (role === "admin") {
      existingLead = await getLeadByIdModel(leadId);
    } else if (role === "employee") {
      existingLead = await getAssignedLeadByIdModel(
        leadId,
        req.user.id
      );
    } else {
      return res.status(403).json({
        message: "Access denied.",
      });
    }

    if (!existingLead) {
      return res.status(404).json({
        message: "Lead not found or not assigned to you",
      });
    }

    const deleted = await deleteLeadModel(leadId);

    if (!deleted) {
      return res.status(404).json({
        message: "Lead not found",
      });
    }

    return res.status(200).json({
      message: "Lead deleted successfully",
    });

  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};