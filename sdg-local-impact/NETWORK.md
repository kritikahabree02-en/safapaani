# NETWORK.md – How my site travels over the web (Unit 1)

> ✏️ **TO DO:** publish the site first, then follow the steps in each section on **your live site**,
> save the screenshots in `images/network/`, and replace every `___` with what you see.
> The values written in *italics* are what GitHub Pages normally returns, so you know what to look for.

Live site: `https://YOUR-USERNAME.github.io/sdg-local-impact/`

## 1. Anatomy of my page URL

`https://YOUR-USERNAME.github.io/sdg-local-impact/index.html?type=Tanker&sort=asc#finder`

| Part | Value | Meaning |
|---|---|---|
| Scheme | `https` | HTTP over TLS: the connection is encrypted |
| Host | `YOUR-USERNAME.github.io` | the server's domain name, turned into an IP address by DNS |
| Port | `443` (hidden) | the default port for HTTPS |
| Path | `/sdg-local-impact/index.html` | which file on the server |
| Query | `?type=Tanker&sort=asc` | extra data for the page; my script reads it with `URLSearchParams` |
| Fragment | `#finder` | jumps to `<section id="finder">`; never sent to the server |

## 2. The page request and the data.json request

How: open the live site → F12 → **Network** tab → tick *Disable cache* → refresh (Ctrl+R).

![Network tab](images/network/network-tab.png)

| Request | Method | Status | Type | Size |
|---|---|---|---|---|
| `sdg-local-impact/` (the page) | *GET* | *200 OK* | document | ___ |
| `data.json` | *GET* | *200 OK* | fetch | ___ |

`GET` means "please send me this resource". `200 OK` means the server found it and sent it.

## 3. Three response headers and what they mean

Click on `data.json` → **Headers** → *Response Headers*.

![data.json headers](images/network/headers.png)

| Header | My value | Meaning |
|---|---|---|
| `content-type` | *application/json; charset=utf-8* | tells the browser the body is JSON text |
| `cache-control` | *max-age=600* | the browser may reuse this copy for 600 seconds (10 minutes) without asking again |
| `etag` | ___ | a fingerprint of the file version; used to ask "has it changed?" on the next load |
| (also) `server` | *GitHub.com* | which server software answered |
| (also) `last-modified` | ___ | when the file was last changed |

## 4. What happens on a second load

Untick *Disable cache* and refresh again.

![Second load](images/network/second-load.png)

- Within 10 minutes, files show **(memory cache)** or **(disk cache)**: the browser did not contact the server at all, because `max-age=600` had not run out.
- After 10 minutes, the browser sends `If-None-Match: <etag>`. If the file has not changed, the server answers **304 Not Modified** with no body, and the browser uses its saved copy. This saves data and time.

My result: ___

## 5. DNS lookup

```
> nslookup YOUR-USERNAME.github.io
```

![nslookup](images/network/nslookup.png)

My result: ___ (GitHub Pages usually answers with 185.199.108.153, .109.153, .110.153 and .111.153.)

DNS turns the name `YOUR-USERNAME.github.io` into an IP address. There are four addresses because GitHub spreads the load across several servers.

## 6. Static or dynamic?

My site is **static**. GitHub Pages only sends the same files (`index.html`, `style.css`, `script.js`, `data.json`) to every visitor, without running any server-side code or database. All the searching, filtering, sorting and saving happens **in the visitor's browser** with JavaScript, and new places and favourites are kept in that browser's `localStorage`, not on the server. A dynamic site (for example PHP or Node with a database) would build the page on the server for each request.

## 7. Step by step: from typing the URL to seeing the page

1. I type the URL and press Enter. The browser reads the scheme (`https`) and host.
2. **DNS:** the browser asks DNS for the IP address of `YOUR-USERNAME.github.io` (cached first, then my router/ISP resolver).
3. **TCP:** the browser opens a connection to that IP on port 443.
4. **TLS:** a handshake checks GitHub's certificate and sets up encryption (the padlock).
5. **HTTP request:** `GET /sdg-local-impact/` is sent.
6. **HTTP response:** `200 OK` with `index.html`.
7. The browser parses the HTML and finds `style.css`, `script.js` and the logo, and requests each one.
8. `script.js` runs and calls `fetch("data.json")`: another `GET`, another `200`.
9. JavaScript builds the cards from the JSON, and the page appears.
