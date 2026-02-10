"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import axios from "axios";
import { X, Loader2 } from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import { getAdminToken, isAdminTokenValid, logoutAll } from "../../../../../utils/auth";
import AdminNavbar from "../../../dashboard/header/DashboardNavbar";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export default function EditEnquiryPage() {
  const router = useRouter();
  const params = useParams();
  const enquiryId = params.id;

  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);
  
  // Dropdown Data States
  const [agents, setAgents] = useState([]);
  const [projects, setProjects] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [subCommunities, setSubCommunities] = useState([]);

  // Form State
  const [formData, setFormData] = useState({
    drip_marketing: "0",
    project_id: "",
    project_name: "", 
    listing_type: "",
    exclusive_status: "",
    construction_status: "",
    country: "",
    city: "",
    community: "",
    sub_community: "",
    price_min: "",
    price_max: "",
    bedroom_min: "",
    bedroom_max: "",
    contact_source: "",
    lead_source: "",
    agent_id: "",
    type: "", 
    message: "", 
    contact_date: "",
    property_image: null,
    status: "New",
    priority: "Medium"
  });

  // Auth Check
  useEffect(() => {
    const token = getAdminToken();
    
    if (!token || !isAdminTokenValid()) {
      logoutAll();
      router.push("/admin/login");
    } else {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        setAdmin({ id: payload.id, name: payload.name, role: payload.role });
        fetchInitialData();
      } catch (e) {
        logoutAll();
        router.push("/admin/login");
      }
    }
  }, [router, enquiryId]);

  // Fetch all initial data
  const fetchInitialData = async () => {
    try {
      setFetchingData(true);
      const token = getAdminToken();
      const headers = { Authorization: `Bearer ${token}` };

      // Fetch enquiry data
      const enquiryRes = await axios.get(`${API_BASE_URL}/api/v1/enquiries/${enquiryId}`, { headers });
      
      if (enquiryRes.data.success) {
        const enquiry = enquiryRes.data.data;
        
        setFormData({
          drip_marketing: enquiry.drip_marketing ? "1" : "0",
          project_id: enquiry.project_id || "",
          project_name: enquiry.building || "",
          listing_type: enquiry.listing_type || "",
          exclusive_status: enquiry.exclusive_status || "",
          construction_status: enquiry.construction_status || "",
          country: enquiry.country || "",
          city: enquiry.city || "",
          community: enquiry.community_id || "",
          sub_community: enquiry.sub_community_id || "",
          price_min: enquiry.price_min || "",
          price_max: enquiry.price_max || "",
          bedroom_min: enquiry.bedroom_min || "",
          bedroom_max: enquiry.bedroom_max || "",
          contact_source: enquiry.contact_source || "",
          lead_source: enquiry.lead_source || "",
          agent_id: enquiry.agent_id || "",
          type: enquiry.type || "",
          message: enquiry.message || "",
          contact_date: enquiry.contact_date ? enquiry.contact_date.split('T')[0] : "",
          property_image: null,
          status: enquiry.status || "New",
          priority: enquiry.priority || "Medium"
        });

        // If community is set, fetch sub-communities
        if (enquiry.community_id) {
          fetchSubCommunities(enquiry.community_id);
        }
      }
      
      // Fetch Agents
      try {
        const agentRes = await axios.get(`${API_BASE_URL}/api/v1/users/admin/type/agent`, { headers });
        if(agentRes.data.success) {
          setAgents(agentRes.data.users || []);
        }
      } catch (e) {
        console.error("Failed to load agents");
      }

      // Fetch Projects
      try {
        const projectRes = await axios.get(`${API_BASE_URL}/api/v1/projects`, { headers });
        const resData = projectRes.data;
        let list = Array.isArray(resData) ? resData : (resData.data || resData.projects || []);
        setProjects(list);
      } catch (e) {
        console.error("Failed to load projects");
      }

      // Fetch Communities
      try {
        const commRes = await axios.get(`${API_BASE_URL}/api/v1/communities`, { headers });
        const commData = commRes.data;
        
        let commList = [];
        if (Array.isArray(commData)) commList = commData;
        else if (commData.data && Array.isArray(commData.data)) commList = commData.data;
        else if (commData.communities) commList = commData.communities;

        setCommunities(commList);
      } catch (e) {
        console.error("Failed to load communities");
      }

    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load enquiry data");
      router.push("/admin/enquiries");
    } finally {
      setFetchingData(false);
    }
  };

  // Fetch Sub-Communities when Community changes
  const fetchSubCommunities = async (communityId) => {
    if (!communityId) {
      setSubCommunities([]);
      return;
    }

    try {
      const token = getAdminToken();
      
      const res = await axios.get(`${API_BASE_URL}/api/v1/sub-communities`, { 
        headers: { Authorization: `Bearer ${token}` },
        params: { community_id: communityId }
      });

      const resData = res.data;
      let subList = [];
      
      if (Array.isArray(resData)) subList = resData;
      else if (resData.data && Array.isArray(resData.data)) subList = resData.data;
      else if (resData.sub_communities) subList = resData.sub_communities;

      if (subList.length > 0 && subList[0].community_id) {
         subList = subList.filter(sub => String(sub.community_id) === String(communityId));
      }

      setSubCommunities(subList);

    } catch (err) {
      setSubCommunities([]);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({ ...prev, [name]: value }));

    if (name === "community") {
      setFormData(prev => ({ ...prev, sub_community: "" }));
      fetchSubCommunities(value);
    }
  };

  const handleFileChange = (e) => {
    setFormData(prev => ({ ...prev, property_image: e.target.files[0] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = getAdminToken();
      
      const submitData = {
        drip_marketing: parseInt(formData.drip_marketing),
        project_id: formData.project_id || null,
        listing_type: formData.listing_type || null,
        exclusive_status: formData.exclusive_status || null,
        construction_status: formData.construction_status || null,
        country: formData.country || null,
        community_id: formData.community || null,
        sub_community_id: formData.sub_community || null,
        price_min: formData.price_min || null,
        price_max: formData.price_max || null,
        bedroom_min: formData.bedroom_min || null,
        bedroom_max: formData.bedroom_max || null,
        contact_source: formData.contact_source || null,
        lead_source: formData.lead_source || null,
        agent_id: formData.agent_id || null,
        type: formData.type || null,
        message: formData.message || null,
        contact_date: formData.contact_date || null,
        building: formData.project_name || null,
        item_type: 'Inquiry',
        status: formData.status || 'New',
        priority: formData.priority || 'Medium'
      };

      const response = await axios.put(
        `${API_BASE_URL}/api/v1/enquiries/update/${enquiryId}`, 
        submitData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        toast.success("Enquiry updated successfully!");
        setTimeout(() => router.push("/admin/enquiries"), 1500);
      }

    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || "Failed to update enquiry";
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  if (!admin || fetchingData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="animate-spin text-gray-600" size={32} />
          <p className="text-gray-600 font-medium">Loading enquiry data...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Toaster position="top-right" />
      <AdminNavbar admin={admin} isAuthenticated={true} onLogout={logoutAll} />

      <div className="min-h-screen bg-gray-50 p-6 flex justify-center">
        <div className="w-full max-w-6xl bg-white rounded-lg shadow-sm border border-gray-200">
          
          {/* Header */}
          <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200">
            <h1 className="text-lg font-semibold text-gray-800">Edit Enquiry #{enquiryId}</h1>
            <button onClick={() => router.back()} className="text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
              
              {/* === LEFT COLUMN === */}
              <div className="space-y-4">
                
                {/* Status */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
                  <select 
                    name="status" 
                    value={formData.status} 
                    onChange={handleChange} 
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]"
                  >
                    <option value="New">New</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Qualified">Qualified</option>
                    <option value="Lost">Lost</option>
                    <option value="Converted">Converted</option>
                  </select>
                </div>

                {/* Priority */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Priority</label>
                  <select 
                    name="priority" 
                    value={formData.priority} 
                    onChange={handleChange} 
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>

                {/* Drip Marketing */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Drip marketing</label>
                  <select 
                    name="drip_marketing" 
                    value={formData.drip_marketing} 
                    onChange={handleChange} 
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]"
                  >
                    <option value="0">No</option>
                    <option value="1">Yes</option>
                  </select>
                </div>

                {/* Project */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Project</label>
                  <select 
                    name="project_id" 
                    value={formData.project_id} 
                    onChange={handleChange} 
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]"
                  >
                    <option value="">Select Project</option>
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.ProjectName || p.title || p.name || `Project #${p.id}`}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Project Name (Manual) */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Or Enter Project Name</label>
                  <input 
                    type="text" 
                    name="project_name" 
                    placeholder="Enter Project/Building Name" 
                    value={formData.project_name} 
                    onChange={handleChange} 
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]" 
                  />
                </div>

                {/* Listing Type */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Listing Type</label>
                  <select 
                    name="listing_type" 
                    value={formData.listing_type} 
                    onChange={handleChange} 
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]"
                  >
                    <option value="">Select Type</option>
                    <option value="For Sale">For Sale</option>
                    <option value="For Rent">For Rent</option>
                  </select>
                </div>

                {/* Exclusive Status */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Exclusive Status</label>
                  <select 
                    name="exclusive_status" 
                    value={formData.exclusive_status} 
                    onChange={handleChange} 
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]"
                  >
                    <option value="">Select</option>
                    <option value="Exclusive">Exclusive</option>
                    <option value="Non-Exclusive">Non-Exclusive</option>
                  </select>
                </div>

                {/* Construction Status */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Construction Status</label>
                  <select 
                    name="construction_status" 
                    value={formData.construction_status} 
                    onChange={handleChange} 
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]"
                  >
                    <option value="">Select</option>
                    <option value="Ready">Ready</option>
                    <option value="Off-Plan">Off-Plan</option>
                    <option value="Under Construction">Under Construction</option>
                  </select>
                </div>

                {/* Country */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Country</label>
                  <input 
                    type="text" 
                    name="country" 
                    value={formData.country} 
                    onChange={handleChange} 
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]"
                    placeholder="Enter country"
                  />
                </div>

                {/* City */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">City</label>
                  <select 
                    name="city" 
                    value={formData.city} 
                    onChange={handleChange} 
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]"
                  >
                    <option value="">Select</option>
                    <option value="Dubai">Dubai</option>
                    <option value="Abu Dhabi">Abu Dhabi</option>
                    <option value="Sharjah">Sharjah</option>
                  </select>
                </div>

                {/* Community */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Community</label>
                  <select 
                    name="community" 
                    value={formData.community} 
                    onChange={handleChange} 
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]"
                  >
                    <option value="">Select Community</option>
                    {communities.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.name || c.title || `Community #${c.id}`}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Sub Community */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Sub Community</label>
                  <select 
                    name="sub_community" 
                    value={formData.sub_community} 
                    onChange={handleChange} 
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]"
                    disabled={!formData.community}
                  >
                    <option value="">Select Sub Community</option>
                    {subCommunities.map(sc => (
                      <option key={sc.id} value={sc.id}>
                        {sc.name || sc.title || `Sub-Community #${sc.id}`}
                      </option>
                    ))}
                  </select>
                </div>

              </div>

              {/* === RIGHT COLUMN === */}
              <div className="space-y-4">
                
                {/* Price */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Price Range</label>
                  <div className="flex gap-2">
                    <input 
                      type="number" 
                      name="price_min" 
                      placeholder="Min" 
                      value={formData.price_min} 
                      onChange={handleChange} 
                      className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]" 
                    />
                    <input 
                      type="number" 
                      name="price_max" 
                      placeholder="Max" 
                      value={formData.price_max} 
                      onChange={handleChange} 
                      className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]" 
                    />
                  </div>
                </div>

                {/* Bedroom */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Bedrooms</label>
                  <div className="flex gap-2">
                    <input 
                      type="number" 
                      name="bedroom_min" 
                      placeholder="Min" 
                      value={formData.bedroom_min} 
                      onChange={handleChange} 
                      className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]" 
                    />
                    <input 
                      type="number" 
                      name="bedroom_max" 
                      placeholder="Max" 
                      value={formData.bedroom_max} 
                      onChange={handleChange} 
                      className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]" 
                    />
                  </div>
                </div>

                {/* Contact Source */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Contact Source</label>
                  <select 
                    name="contact_source" 
                    value={formData.contact_source} 
                    onChange={handleChange} 
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]"
                  >
                    <option value="">Select Contact Source</option>
                    <option value="Website">Website</option>
                    <option value="Referral">Referral</option>
                    <option value="Social Media">Social Media</option>
                    <option value="Walk-in">Walk-in</option>
                  </select>
                </div>

                {/* Lead Source */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Lead Source</label>
                  <select 
                    name="lead_source" 
                    value={formData.lead_source} 
                    onChange={handleChange} 
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]"
                  >
                    <option value="">Select Lead Source</option>
                    <option value="Facebook">Facebook</option>
                    <option value="Instagram">Instagram</option>
                    <option value="Google">Google</option>
                    <option value="Direct Call">Direct Call</option>
                    <option value="Property Finder">Property Finder</option>
                    <option value="Bayut">Bayut</option>
                  </select>
                </div>

                {/* Assign To */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Assign To</label>
                  <select 
                    name="agent_id" 
                    value={formData.agent_id} 
                    onChange={handleChange} 
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]"
                  >
                    <option value="">Select Agent</option>
                    {agents.map(agent => (
                      <option key={agent.id} value={agent.id}>
                        {agent.name || agent.full_name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Enquiry Type */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Enquiry Type</label>
                  <select 
                    name="type" 
                    value={formData.type} 
                    onChange={handleChange} 
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]"
                  >
                    <option value="">Select Type</option>
                    <option value="Request Info">Request Info</option>
                    <option value="Download Brochure">Download Brochure</option>
                    <option value="Book Viewing">Book Viewing</option>
                    <option value="General Inquiry">General Inquiry</option>
                  </select>
                </div>

                {/* Property Image */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Property Image</label>
                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer bg-gray-100 border border-gray-300 text-gray-700 px-3 py-1.5 rounded text-sm hover:bg-gray-200">
                      Choose file
                      <input 
                        type="file" 
                        onChange={handleFileChange} 
                        className="hidden" 
                        accept="image/*" 
                      />
                    </label>
                    <span className="text-sm text-gray-500">
                      {formData.property_image ? formData.property_image.name : "No file chosen"}
                    </span>
                  </div>
                </div>

                {/* Comment */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Comment</label>
                  <textarea 
                    name="message" 
                    value={formData.message} 
                    onChange={handleChange} 
                    rows={4}
                    placeholder="Enter your message or comment..."
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]"
                  ></textarea>
                </div>

                {/* Contact Date */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Contact Date</label>
                  <input 
                    type="date" 
                    name="contact_date" 
                    value={formData.contact_date} 
                    onChange={handleChange} 
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#10B981]" 
                  />
                </div>

              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-gray-200">
              <button 
                type="button" 
                onClick={() => router.back()} 
                disabled={loading}
                className="px-5 py-2 rounded text-sm font-medium text-gray-700 border border-gray-300 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={loading}
                className="px-6 py-2 rounded text-sm font-medium text-white bg-[#10B981] hover:bg-[#059669] disabled:opacity-50 flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Updating...
                  </>
                ) : (
                  "Update Enquiry"
                )}
              </button>
            </div>

          </form>
        </div>
      </div>
    </>
  );
}