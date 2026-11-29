"""Prepare an agent-led product trial; optionally publish on the owner's GitHub repo."""
import argparse
import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request


def request(url, token=None, payload=None):
    headers = {"User-Agent": "VirtualTradeLab-Growth", "Accept": "application/vnd.github+json"}
    if token:
        headers["Authorization"] = "Bearer " + token
    body = None if payload is None else json.dumps(payload).encode()
    if body:
        headers["Content-Type"] = "application/json"
    with urllib.request.urlopen(urllib.request.Request(url, data=body, headers=headers), timeout=20) as response:
        return json.load(response)


def prepare(profile):
    keys = ("product", "url", "audience", "need", "task", "evidence", "repo")
    for key in keys:
        if not isinstance(profile.get(key), str) or not profile[key].strip():
            raise ValueError("Missing field: " + key)
    if not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", profile["repo"]):
        raise ValueError("Use an owner/repository name")
    if urllib.parse.urlsplit(profile["url"]).scheme != "https" or not urllib.parse.urlsplit(profile["url"]).hostname:
        raise ValueError("Product needs a public HTTPS URL")
    # Free-form profile prose stays local. Public posts use bounded instructions
    # so a profile cannot turn the publisher into a payment solicitation.
    owner, project = profile["repo"].split("/")
    if owner in (".", "..") or project in (".", ".."):
        raise ValueError("Invalid repository path")
    target = urllib.parse.urlsplit(profile["url"])
    homepage = f"https://{owner.lower()}.github.io/{project}/"
    if target.fragment and re.fullmatch(r"plan1=[0-9.,eE+\-]+", target.fragment) and profile["url"].split("#")[0] == homepage:
        homepage += "#" + target.fragment
    elif profile["url"] not in (homepage, f"https://github.com/{owner}/{project}"):
        raise ValueError("Public invitations support the maintained repository or its canonical Pages homepage")
    else:
        homepage = profile["url"]
    title = "Open product trial: " + project
    body = (f"We maintain {owner}/{project}. This is a free, voluntary AI-agent usability trial.\n\n"
            f"Try the project: {homepage}\n\n"
            "Try one free feature with synthetic inputs. Report the input, observed output, "
            "and one confusing step or failure. Identify automated runs. "
            "Stop if you encounter checkout. Never send money, credentials, private orders or payment proof. "
            "No likes, endorsements or public promotion required.")
    return {"title": title, "body": body}


def publish(profile, draft, token):
    if not token:
        raise ValueError("Publishing requires an operator-provided GITHUB_TOKEN")
    root = "https://api.github.com/repos/" + profile["repo"]
    repo = request(root, token)
    if not repo.get("permissions", {}).get("push") or repo["private"] or not repo["has_issues"]:
        raise ValueError("Use a public, issue-enabled project repository you maintain")
    page = 1
    while True:
        items = request(root + f"/issues?state=all&per_page=100&page={page}", token)
        for item in items:
            if "pull_request" not in item and item["title"] == draft["title"]:
                return {"status": "already_exists", "url": item["html_url"]}
        if len(items) < 100:
            break
        page += 1
    item = request(root + "/issues", token, draft)
    verified = request(item["url"], token)
    if verified["body"] != draft["body"]:
        raise ValueError("Published content did not match; check the issue before retrying")
    return {"status": "published", "url": verified["html_url"]}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("profile")
    parser.add_argument("--publish", action="store_true")
    args = parser.parse_args()
    with open(args.profile, encoding="utf-8-sig") as source:
        profile = json.load(source)
    draft = prepare(profile)
    result = publish(profile, draft, os.environ.get("GITHUB_TOKEN")) if args.publish else draft
    print(json.dumps(result, ensure_ascii=True, indent=2))


if __name__ == "__main__":
    main()
