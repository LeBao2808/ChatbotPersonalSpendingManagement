import { mcpTools, executeTool } from './mcp-server';

interface MCPMessage {
  id: string;
  method: string;
  params?: Record<string, unknown>;
}

interface MCPResponse {
  id: string;
  result?: unknown;
  error?: { code: number; message: string };
}

class MCPClient {
  private messageId = 0;

  async listTools(): Promise<typeof mcpTools> {
    return mcpTools;
  }

  async callTool(name: string, arguments_: Record<string, unknown>): Promise<string> {
    try {
      return await executeTool(name, arguments_);
    } catch (error) {
      throw new Error(`Tool execution failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private generateId(): string {
    return (++this.messageId).toString();
  }

  async sendMessage(method: string, params?: Record<string, unknown>): Promise<MCPResponse> {
    const message: MCPMessage = {
      id: this.generateId(),
      method,
      params
    };

    // Simulate MCP protocol handling
    switch (method) {
      case 'tools/list':
        return {
          id: message.id,
          result: { tools: await this.listTools() }
        };
      
      case 'tools/call':
        if (!params?.name || typeof params.name !== 'string') {
          return {
            id: message.id,
            error: { code: -32602, message: 'Invalid tool name' }
          };
        }
        
        try {
          const result = await this.callTool(params.name, params.arguments as Record<string, unknown> || {});
          return {
            id: message.id,
            result: { content: [{ type: 'text', text: result }] }
          };
        } catch (error) {
          return {
            id: message.id,
            error: { code: -32603, message: error instanceof Error ? error.message : 'Unknown error' }
          };
        }
      
      default:
        return {
          id: message.id,
          error: { code: -32601, message: 'Method not found' }
        };
    }
  }
}

export const mcpClient = new MCPClient();