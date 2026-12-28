import {
  createFollowupModel,
  getAllFollowupsModel,
  getAssignedFollowupsModel,
  getFollowupByIdModel,
  getAssignedFollowupByIdModel,
  updateFollowupModel,
  deleteFollowupModel,
} from "../models/followupModel.js";

export const createFollowup = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin only.",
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
        message: "Follow-up date is required",
      });
    }

    if (!leadId && !customerId) {
      return res.status(400).json({
        message: "Please select a Lead or Customer",
      });
    }

    const followupId = await createFollowupModel({
      leadId,
      customerId,
      followupType,
      followupDate,
      followupTime,
      notes,
      status,
      assignedTo,
    });

    const followup = await getFollowupByIdModel(followupId);

    return res.status(201).json({
      message: "Follow-up created successfully",
      followup,
    });
  } catch (error) {
    console.error("Create Follow-up Error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

export const getFollowups = async (req, res) => {
  try {
    let followups;

    if (req.user.role === "admin") {
      followups = await getAllFollowupsModel();
    } else if (req.user.role === "employee") {
      followups = await getAssignedFollowupsModel(req.user.id);
    } else {
      return res.status(403).json({
        message: "Access denied.",
      });
    }

    return res.status(200).json({
      message: "Follow-ups fetched successfully",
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

export const getFollowupById = async (req, res) => {
  try {
    let followup;

    if (req.user.role === "admin") {
      followup = await getFollowupByIdModel(req.params.id);
    } else if (req.user.role === "employee") {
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
        message: "Follow-up not found",
      });
    }

    return res.status(200).json({
      message: "Follow-up fetched successfully",
      followup,
    });
  } catch (error) {
    console.error("Get Follow-up Error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

export const updateFollowup = async (req, res) => {
  try {
    const { id } = req.params;

    let existingFollowup;

    if (req.user.role === "admin") {
      existingFollowup = await getFollowupByIdModel(id);
    } else if (req.user.role === "employee") {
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
        message: "Follow-up not found",
      });
    }

    let updateData;

    if (req.user.role === "admin") {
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

      // Remove undefined fields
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

    const followup = await getFollowupByIdModel(id);

    return res.status(200).json({
      message: "Follow-up updated successfully",
      followup,
    });
  } catch (error) {
    console.error("Update Follow-up Error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

export const deleteFollowup = async (req, res) => {
  try {
    const { id } = req.params;

    let existingFollowup;

    if (req.user.role === "admin") {
      existingFollowup = await getFollowupByIdModel(id);
    } else if (req.user.role === "employee") {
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
        message: "Follow-up not found",
      });
    }

    await deleteFollowupModel(id);

    return res.status(200).json({
      message: "Follow-up deleted successfully",
    });
  } catch (error) {
    console.error("Delete Follow-up Error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};