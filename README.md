<!-- @format -->

# 📚 Digital Library

A full-stack library management web app with a dark UI.

**Live demo:** https://digital-library-ten-xi.vercel.app
(The first load can take about 50 seconds while the free server wakes up.)

## Screenshots

![Home](screenshots/home.png)

![Book details and reviews](screenshots/details.png)

![Admin dashboard](screenshots/admin.png)

## Features

### Readers

- Register, log in and search books by title or author
- View book covers and details
- Login is required to access the library
- Borrow for 7, 14, 21 or 30 days and stay within a borrow limit
- See the rental charge for each book before borrowing (per day, per copy)
- Track the return-by date, days left and late fine on My Books
- View My Receipts: a 3D receipt card for every borrow
- Rate and review books (one review per book, which can be updated)
- See the Top Rated Books section on the home page
- Read online with a link on every book card
- Save books to My Wishlist, with a saved-book count in the menu
- Get reminders for late and due soon books, highlighted in red and yellow on My Books
- The live demo needs an account (register to try it)

### Admin

- Add and delete books, including cover and read links
- View all borrow records
- View All Receipts from every reader, with search by reader, email or book
- Dashboard statistics: titles, copies, available and borrowed books, readers, reviews, overdue books and the top 3 most borrowed books
- Mark receipts as Paid at the counter, and readers see Paid or Unpaid on their receipts

### Security

- JWT authentication
- Role-based access (reader and admin)

## Tech Stack

React (Vite), Axios, Node.js, Express, MongoDB Atlas

**Deployment:** frontend on Vercel, backend on Render

## API Routes

| Method              | Route                    | Access    | Purpose                               |
| ------------------- | ------------------------ | --------- | ------------------------------------- |
| GET                 | `/api/books`             | Public    | List and search books                 |
| GET                 | `/api/books/:id`         | Public    | Get one book                          |
| POST / PUT / DELETE | `/api/books`             | Admin     | Add, update and delete books          |
| GET                 | `/api/reviews/:bookId`   | Public    | Reviews of a book with average rating |
| POST                | `/api/reviews/:bookId`   | Logged in | Add or update my review               |
| GET                 | `/api/reviews/top/rated` | Public    | Top rated books                       |
| GET                 | `/api/stats`             | Admin     | Dashboard statistics                  |
| GET                 | `/api/wishlist`          | Logged in | View my wishlist                      |
| POST / DELETE       | `/api/wishlist/:bookId`  | Logged in | Save or remove a book                 |

Authentication and borrow routes are available under `/api/auth` and `/api/borrows`.

## Run Locally

1. Backend: create `backend/.env` with `MONGO_URI` and `JWT_SECRET`, then run:
   ```
   cd backend
   npm install
   npm run dev
   ```
2. Frontend (in a second terminal):
   ```
   cd library-ui
   npm install
   npm run dev
   ```

## Future Improvements

- Email reminders for books that are due or overdue
- Online payment for rental charges and late fines
- Read full books inside the app instead of opening an external link
- Personal recommendations based on each reader's reviews and borrow history
- Reservation for books with no copies available
