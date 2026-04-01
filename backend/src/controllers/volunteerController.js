import Volunteer from "../models/Volunteer.js";
import { recommendRoles } from "../services/groqService.js";
import { sendEmail } from "../services/resendService.js";

export async function listVolunteers(req, res, next){
  try{
    const filter = (req.user.role === "volunteer") ? { user: req.user._id } : {};
    const items = await Volunteer.find(filter).populate("user", "name email role").sort({ createdAt: -1 });
    res.json(items);
  }catch(err){ next(err); }
}

export async function registerVolunteer(req, res, next){
  try{
    const { eventName, skills, availability, profile } = req.body;

    const skillsArr = String(skills || "")
      .split(",")
      .map(x => x.trim())
      .filter(Boolean);

    const item = await Volunteer.create({
      eventName,
      skills: skillsArr,
      availability: availability || "Full Day",
      profile: profile || "",
      user: req.user._id
    });

    await sendEmail({
      to: process.env.ADMIN_EMAIL || "delivered@resend.dev",
      subject: "New Volunteer Registration",
      html: `<p><b>${req.user.name}</b> registered for <b>${eventName}</b></p>`
    }).catch(()=>{});

    res.status(201).json(item);
  }catch(err){
    if(err.code === 11000){
      res.status(400);
      return next(new Error("Already registered for this event"));
    }
    next(err);
  }
}

export async function updateRole(req, res, next){
  try{
    const { id } = req.params;
    const { assignedRole } = req.body;

    const item = await Volunteer.findById(id).populate("user", "email name");
    if(!item){ res.status(404); throw new Error("Volunteer entry not found"); }

    item.assignedRole = assignedRole || "";
    await item.save();

    await sendEmail({
      to: item.user.email,
      subject: "Volunteer Role Assigned ✅",
      html: `<p>Hello ${item.user.name},</p><p>Your role for <b>${item.eventName}</b> is assigned as: <b>${item.assignedRole}</b></p>`
    }).catch(()=>{});

    res.json(item);
  }catch(err){ next(err); }
}

export async function removeVolunteer(req, res, next){
  try{
    const { id } = req.params;
    const item = await Volunteer.findByIdAndDelete(id);
    if(!item){ res.status(404); throw new Error("Volunteer entry not found"); }
    res.json({ message: "Removed" });
  }catch(err){ next(err); }
}

export async function aiRecommend(req, res, next){
  try{
    const { id } = req.params;

    const item = await Volunteer.findById(id);
    if(!item){ res.status(404); throw new Error("Volunteer entry not found"); }

    const roles = await recommendRoles({
      eventName: item.eventName,
      skills: item.skills || [],
      availability: item.availability,
      profile: item.profile
    });

    item.aiSuggestedRoles = roles;
    await item.save();

    res.json({ message: "AI updated", roles });
  }catch(err){ next(err); }
}
