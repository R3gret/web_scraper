import { SchemaTemplate } from "./types";

export const SCHEMA_TEMPLATES: SchemaTemplate[] = [
  {
    id: "generic",
    label: "Generic Auto",
    icon: "✨",
    description: "Automatically extract main topics and key entities",
    schema: {
      main_topic: "",
      summary: "",
      key_entities_found: [
        {
          entity_name: "",
          entity_type: "",
          details: ""
        }
      ]
    },
  },
  {
    id: "dynamic_list",
    label: "Dynamic List",
    icon: "📋",
    description: "Extract a list of whatever items are on the page",
    schema: {
      page_type: "",
      items: [
        {
          item_name: "",
          key_details: "",
          price_or_value: ""
        }
      ]
    },
  },
  {
    id: "pricing",
    label: "Pricing",
    icon: "💰",
    description: "Extract pricing tiers and plan details",
    schema: {
      company_name: "",
      pricing_tiers: [],
      core_features: [],
      target_audience: "",
      free_trial: "",
      currency: "",
    },
  },
  {
    id: "contact",
    label: "Contact",
    icon: "📞",
    description: "Extract contact and company info",
    schema: {
      company_name: "",
      email: "",
      phone: "",
      address: "",
      website: "",
      social_links: [],
    },
  },
  {
    id: "product",
    label: "Product",
    icon: "📦",
    description: "Extract product listings",
    schema: {
      product_name: "",
      price: "",
      description: "",
      sku: "",
      availability: "",
      specifications: [],
      images: [],
    },
  },
  {
    id: "jobs",
    label: "Jobs",
    icon: "💼",
    description: "Extract job postings",
    schema: {
      job_title: "",
      company: "",
      location: "",
      salary_range: "",
      job_type: "",
      required_skills: [],
      experience_required: "",
      application_deadline: "",
    },
  },
  {
    id: "article",
    label: "Article",
    icon: "📰",
    description: "Extract article metadata",
    schema: {
      title: "",
      author: "",
      published_date: "",
      summary: "",
      tags: [],
      category: "",
      word_count: "",
    },
  },
  {
    id: "review",
    label: "Reviews",
    icon: "⭐",
    description: "Extract product or service reviews",
    schema: {
      product_name: "",
      average_rating: "",
      total_reviews: "",
      pros: [],
      cons: [],
      sentiment: "",
      top_review: "",
    },
  },
];
