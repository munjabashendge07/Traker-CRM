import {
  createFollowupModel,
  getCustomerAssignmentModel,
  getAllFollowupsModel,
  getAssignedFollowupsModel,
  getFollowupByIdModel,
  getAssignedFollowupByIdModel,
  updateFollowupModel,
  deleteFollowupModel,
} from "../models/followupModel.js";

// CREATE FOLLOW-UP
export const createFollowup = async (req, res) => {
  try {
    const role = String(req.user.role || "").toLowerCase();
    const employeeId = req.user.id;

    if (role !== "admin" && role !== "employee") {
      return res.status(403).json({
        message: "Access denied.",
      });
    }

    const {
      leadId,
      customerId,
      followupType,
      followupDate,
      followupTime,
      notes,
      status,
      assignedTo,
    } = req.body;

    if (!followupDate) {
      return res.status(400).json({
        message: "Follow-up date is required.",
      });
    }

    if ((!leadId && !customerId) || (leadId && customerId)) {
      return res.status(400).json({
        message: "Please select either a Lead or a Customer.",
      });
    }

    let finalAssignedTo = assignedTo || null;

    // EMPLOYEE CAN CREATE FOLLOW-UP ONLY FOR OWN CUSTOMER
    if (role === "employee") {
      if (leadId) {
        return res.status(403).json({
          message: "Employees can create follow-ups only for their assigned customers.",
        });
      }

      const customer = await getCustomerAssignmentModel(customerId);

      if (!customer) {
        return res.status(404).json({
          message: "Customer not found.",
        });
      }

      if (Number(customer.assignedTo) !== Number(employeeId)) {
        return res.status(403).json({
          message: "You can create follow-ups only for your assigned customers.",
        });
      }

      // Automatically assign follow-up to logged-in employee
      finalAssignedTo = employeeId;
    }

    // ADMIN CUSTOMER FOLLOW-UP
    if (role === "admin" && customerId) {
      const customer = await getCustomerAssignmentModel(customerId);

      if (!customer) {
        return res.status(404).json({
          message: "Customer not found.",
        });
      }

      // If admin did not select an employee,
      // use the customer's assigned employee.
      if (!finalAssignedTo) {
        finalAssignedTo = customer.assignedTo || null;
      }
    }

    const followupId = await createFollowupModel({
      leadId,
      customerId,
      followupType,
      followupDate,
      followupTime,
      notes,
      status,
      assignedTo: finalAssignedTo,
    });

    const followup = await getFollowupByIdModel(followupId);

    return res.status(201).json({
      message: "Follow-up created successfully.",
      followup,
    });
  } catch (error) {
    console.error("Create Follow-up Error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

// GET FOLLOW-UPS
export const getFollowups = async (req, res) => {
  try {
    const role = String(req.user.role || "").toLowerCase();

    let followups;

    if (role === "admin") {
      followups = await getAllFollowupsModel();
    } else if (role === "employee") {
      followups = await getAssignedFollowupsModel(req.user.id);
    } else {
      return res.status(403).json({
        message: "Access denied.",
      });
    }

    return res.status(200).json({
      message: "Follow-ups fetched successfully.",
      totalFollowups: followups.length,
      followups,
    });
  } catch (error) {
    console.error("Get Follow-ups Error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

// GET FOLLOW-UP BY ID
export const getFollowupById = async (req, res) => {
  try {
    const role = String(req.user.role || "").toLowerCase();

    let followup;

    if (role === "admin") {
      followup = await getFollowupByIdModel(req.params.id);
    } else if (role === "employee") {
      followup = await getAssignedFollowupByIdModel(
        req.params.id,
        req.user.id
      );
    } else {
      return res.status(403).json({
        message: "Access denied.",
      });
    }

    if (!followup) {
      return res.status(404).json({
        message: "Follow-up not found.",
      });
    }

    return res.status(200).json({
      message: "Follow-up fetched successfully.",
      followup,
    });
  } catch (error) {
    console.error("Get Follow-up Error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

// UPDATE FOLLOW-UP
export const updateFollowup = async (req, res) => {
  try {
    const { id } = req.params;
    const role = String(req.user.role || "").toLowerCase();

    let existingFollowup;

    if (role === "admin") {
      existingFollowup = await getFollowupByIdModel(id);
    } else if (role === "employee") {
      existingFollowup = await getAssignedFollowupByIdModel(
        id,
        req.user.id
      );
    } else {
      return res.status(403).json({
        message: "Access denied.",
      });
    }

    if (!existingFollowup) {
      return res.status(404).json({
        message: "Follow-up not found.",
      });
    }

    let updateData;

    if (role === "admin") {
      updateData = req.body;
    } else {
      const {
        followupType,
        followupDate,
        followupTime,
        notes,
        status,
      } = req.body;

      updateData = {
        followupType,
        followupDate,
        followupTime,
        notes,
        status,
      };

      Object.keys(updateData).forEach((key) => {
        if (updateData[key] === undefined) {
          delete updateData[key];
        }
      });

      if (Object.keys(updateData).length === 0) {
        return res.status(400).json({
          message: "No valid fields provided for update.",
        });
      }
    }

    await updateFollowupModel(id, updateData);

    const followup =
      role === "admin"
        ? await getFollowupByIdModel(id)
        : await getAssignedFollowupByIdModel(id, req.user.id);

    return res.status(200).json({
      message: "Follow-up updated successfully.",
      followup,
    });
  } catch (error) {
    console.error("Update Follow-up Error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

// DELETE FOLLOW-UP
export const deleteFollowup = async (req, res) => {
  try {
    const { id } = req.params;
    const role = String(req.user.role || "").toLowerCase();

    let existingFollowup;

    if (role === "admin") {
      existingFollowup = await getFollowupByIdModel(id);
    } else if (role === "employee") {
      existingFollowup = await getAssignedFollowupByIdModel(
        id,
        req.user.id
      );
    } else {
      return res.status(403).json({
        message: "Access denied.",
      });
    }

    if (!existingFollowup) {
      return res.status(404).json({
        message: "Follow-up not found.",
      });
    }

    await deleteFollowupModel(id);

    return res.status(200).json({
      message: "Follow-up deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Follow-up Error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};