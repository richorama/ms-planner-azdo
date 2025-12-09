## ✅ Copilot Task: Microsoft Lists Automation (via Microsoft Graph)

Build a JavaScript demo that:

### 1. **Authenticates with Microsoft Graph**

* Use `@microsoft/microsoft-graph-client` and `@azure/identity`.
* Authenticate with `DeviceCodeCredential` or `ClientSecretCredential`.
* Target **Sites & Lists** permissions:

  * `Sites.ReadWrite.All`
  * `Sites.Manage.All`
  * `Sites.Read.All`

### 2. **Creates a Microsoft List**

Implement a function:

`createList(siteId, listName)`

It should:

* Call `POST /sites/{siteId}/lists`
* Create a list using the `genericList` template
* Add sample columns (e.g., `Status`, choice field)

### 3. **Adds and Updates Items**

Implement functions:

`addListItem(siteId, listId, fields)`
`updateListItem(siteId, listId, itemId, fields)`

Use:

* `POST /sites/{siteId}/lists/{listId}/items`
* `PATCH /sites/{siteId}/lists/{listId}/items/{itemId}/fields`

### 4. **Fetches Changes Using Delta Queries**

Implement:

`getListDelta(siteId, listId, deltaLink?)`

Behaviour:

* If no deltaLink → call
  `GET /sites/{siteId}/lists/{listId}/items/delta`
* Store returned `@odata.deltaLink`
* On next run → call with the saved link
* Output only changed items

### 5. **Creates a Webhook Subscription for Change Events**

Implement:

`createListSubscription(siteId, listId, callbackUrl)`

Use:

```
POST /subscriptions
{
  resource: `/sites/${siteId}/lists/${listId}/items`,
  changeType: "created,updated,deleted",
  notificationUrl: callbackUrl,
  expirationDateTime: <max allowed>,
  clientState: "secret"
}
```

Include:

* Automatic subscription renewal function
* Logging of incoming webhook payloads
* A lightweight Express server to receive notifications

### 6. **End-to-End Demo Script**

Create `demo.js` that:

1. Authenticates
2. Creates a list
3. Adds an item
4. Updates an item
5. Sets up a subscription
6. Shows delta-query output
7. Prints change notifications received by the Express callback

Use clean async functions and modern JS patterns.

