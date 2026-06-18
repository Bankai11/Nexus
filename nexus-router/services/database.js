const { supabase } = require('../config/database');

class DatabaseService {
  /**
   * Save incoming request
   */
  async saveRequest({ source, payload, priority }) {
    if (!supabase) throw new Error("Database client is not initialized.");
    const { data, error } = await supabase
      .from('requests')
      .insert({ source, payload, priority })
      .select('id, created_at, source, payload, priority')
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Save routing engine decision
   */
  async saveRoute({ request_id, route_type, confidence, reason }) {
    if (!supabase) throw new Error("Database client is not initialized.");
    const { data, error } = await supabase
      .from('routes')
      .insert({ request_id, route_type, confidence, reason })
      .select('id, request_id, route_type, confidence, reason')
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Save process log event
   */
  async saveLog({ request_id, status, latency_ms, notes }) {
    if (!supabase) throw new Error("Database client is not initialized.");
    const { data, error } = await supabase
      .from('logs')
      .insert({ request_id, status, latency_ms, notes })
      .select('id, request_id, status, latency_ms, notes, created_at')
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Fetch all requests
   */
  async getRequests(limit = 50) {
    if (!supabase) throw new Error("Database client is not initialized.");
    const { data, error } = await supabase
      .from('requests')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  }

  /**
   * Fetch all routing decisions
   */
  async getRoutes(limit = 50) {
    if (!supabase) throw new Error("Database client is not initialized.");
    const { data, error } = await supabase
      .from('routes')
      .select('*')
      .order('id', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  }

  /**
   * Fetch all logs
   */
  async getLogs(limit = 50) {
    if (!supabase) throw new Error("Database client is not initialized.");
    const { data, error } = await supabase
      .from('logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  }
}

module.exports = new DatabaseService();
