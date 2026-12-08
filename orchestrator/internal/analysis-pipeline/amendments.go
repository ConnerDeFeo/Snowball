package analysispipeline

import (
	"net/http"

	"orchestrator/internal/proxy"
)

// HandleAmendments forwards reads of cached 10-K/A and 10-Q/A filings (plain
// JSON, not SSE): the list (with years in the query string) and a single amendment's markdown.
func (c *Client) HandleAmendments(w http.ResponseWriter, r *http.Request) {
	url := c.baseURL + r.URL.Path
	if r.URL.RawQuery != "" {
		url += "?" + r.URL.RawQuery
	}

	proxy.JSON(w, r, r.Method, url, r.Body)
}
