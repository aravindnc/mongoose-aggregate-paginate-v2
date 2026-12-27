"use strict";

let mongoose = require("mongoose");
let expect = require("chai").expect;
let mongooseAggregatePaginate = require("../index");

let MONGO_URI = "mongodb://127.0.0.1/mongoose_paginate_test";

let AuthorSchema = new mongoose.Schema({
  name: String,
});
let Author = mongoose.model("Author", AuthorSchema);

let BookSchema = new mongoose.Schema({
  title: String,
  date: Date,
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Author",
  },
});

BookSchema.plugin(mongooseAggregatePaginate);

let Book = mongoose.model("Book", BookSchema);

describe("mongoose-paginate", function () {
  before(async function () {
    await mongoose.connect(MONGO_URI);
  });

  before(async function () {
    await mongoose.connection.db.dropDatabase();
  });

  before(function () {
    let book,
      books = [];
    let date = new Date();
    return Author.create({
      name: "Arthur Conan Doyle",
    }).then(function (author) {
      for (let i = 1; i <= 100; i++) {
        book = new Book({
          title: "Book #" + i,
          date: new Date(date.getTime() + i),
          author: author._id,
        });
        books.push(book);
      }
      return Book.create(books);
    });
  });

  afterEach(function () {});

  it("promise return test", function () {
    var aggregate = Book.aggregate([
      {
        $match: {
          title: {
            $in: [/Book/i],
          },
        },
      },
    ]);

    let promise = aggregate.paginateExec({});
    // let promise = Book.aggregatePaginate(aggregate, {});
    expect(promise.then).to.be.an.instanceof(Function);
  });

  it("callback test", function (done) {
    var aggregate = Book.aggregate([
      {
        $match: {
          title: {
            $in: [/Book/i],
          },
        },
      },
    ]);

    aggregate.paginateExec({}, function (err, result) {
      expect(err).to.be.null;
      expect(result).to.be.an.instanceOf(Object);
      done();
    });
  });

  it("count query test", function () {
    var query = {
      title: {
        $in: [/Book/i],
      },
    };
    var aggregate = Book.aggregate([
      {
        $match: query,
      },
      {
        $sort: {
          date: 1,
        },
      },
    ]);
    var options = {
      limit: 10,
      page: 5,
      allowDiskUse: true,
      countQuery: Book.aggregate([
        {
          $match: query,
        },
      ]),
    };
    return Book.aggregatePaginate(aggregate, options).then((result) => {
      expect(result.docs).to.have.length(10);
      expect(result.docs[0].title).to.equal("Book #41");
      expect(result.totalDocs).to.equal(100);
      expect(result.limit).to.equal(10);
      expect(result.page).to.equal(5);
      expect(result.pagingCounter).to.equal(41);
      expect(result.hasPrevPage).to.equal(true);
      expect(result.hasNextPage).to.equal(true);
      expect(result.prevPage).to.equal(4);
      expect(result.nextPage).to.equal(6);
      expect(result.totalPages).to.equal(10);
    });
  });

  describe("paginates", function () {
    it("with global limit and page", function () {
      Book.aggregatePaginate.options = {
        limit: 20,
      };

      var aggregate = Book.aggregate([
        {
          $match: {
            title: {
              $in: [/Book/i],
            },
          },
        },
        {
          $sort: {
            date: 1,
          },
        },
      ]);
      var options = {
        limit: 10,
        page: 5,
        allowDiskUse: true,
      };
      return Book.aggregatePaginate(aggregate, options).then((result) => {
        expect(result.docs).to.have.length(10);
        expect(result.docs[0].title).to.equal("Book #41");
        expect(result.totalDocs).to.equal(100);
        expect(result.limit).to.equal(10);
        expect(result.page).to.equal(5);
        expect(result.pagingCounter).to.equal(41);
        expect(result.hasPrevPage).to.equal(true);
        expect(result.hasNextPage).to.equal(true);
        expect(result.prevPage).to.equal(4);
        expect(result.nextPage).to.equal(6);
        expect(result.totalPages).to.equal(10);
      });
    });

    it("with custom labels", function () {
      var aggregate = Book.aggregate([
        {
          $match: {
            title: {
              $in: [/Book/i],
            },
          },
        },
        {
          $sort: {
            date: 1,
          },
        },
      ]);

      const myCustomLabels = {
        totalDocs: "itemCount",
        docs: "itemsList",
        limit: "perPage",
        page: "currentPage",
        hasNextPage: "hasNext",
        hasPrevPage: "hasPrev",
        nextPage: "next",
        prevPage: "prev",
        totalPages: "pageCount",
        pagingCounter: "pageCounter",
      };

      var options = {
        // limit: 10,
        page: 5,
        customLabels: myCustomLabels,
      };
      return Book.aggregatePaginate(aggregate, options).then((result) => {
        expect(result.itemsList).to.have.length(20);
        expect(result.itemsList[0].title).to.equal("Book #81");
        expect(result.itemCount).to.equal(100);
        expect(result.perPage).to.equal(20);
        expect(result.currentPage).to.equal(5);
        expect(result.pageCounter).to.equal(81);
        expect(result.hasPrev).to.equal(true);
        expect(result.hasNext).to.equal(false);
        expect(result.prev).to.equal(4);
        expect(result.next).to.equal(null);
        expect(result.pageCount).to.equal(5);
      });
    });

    it("with offset", function () {
      var aggregate = Book.aggregate([
        {
          $match: {
            title: {
              $in: [/Book/i],
            },
          },
        },
        {
          $sort: {
            date: 1,
          },
        },
      ]);

      const myCustomLabels = {
        totalDocs: "itemCount",
        docs: "itemsList",
        limit: "perPage",
        page: "currentPage",
        hasNextPage: "hasNext",
        hasPrevPage: "hasPrev",
        nextPage: "next",
        prevPage: "prev",
        totalPages: "pageCount",
        pagingCounter: "pageCounter",
      };

      var options = {
        // limit: 10,
        offset: 80,
        customLabels: myCustomLabels,
      };

      return Book.aggregatePaginate(aggregate, options).then((result) => {
        expect(result.itemsList).to.have.length(20);
        expect(result.itemsList[0].title).to.equal("Book #81");
        expect(result.itemCount).to.equal(100);
        expect(result.perPage).to.equal(20);
        expect(result.currentPage).to.equal(5);
        expect(result.pageCounter).to.equal(81);
        expect(result.hasPrev).to.equal(true);
        expect(result.hasNext).to.equal(false);
        expect(result.prev).to.equal(4);
        expect(result.next).to.equal(null);
        expect(result.pageCount).to.equal(5);
      });
    });

    it("without facet", () => {
      // part of the reason for this test is due to working the usage of $search in the aggregation pipeline which is
      // not supported with facets. The building of a query without facets previously had a bug that meant the pagination
      // details were based on a single page of results, rather than the full count of results from a pipeline. While
      // this is a basic test it verifies the pagination still returns the correct result while not using facets.
      var aggregate = Book.aggregate([
        {
          $match: {
            title: {
              $in: [/Book/i],
            },
          },
        },
        {
          $sort: {
            date: 1,
          },
        },
      ]);
      var options = {
        limit: 10,
        page: 2,
        useFacet: false,
      };
      return Book.aggregatePaginate(aggregate, options).then((result) => {
        expect(result.docs).to.have.length(10);
        expect(result.docs[0].title).to.equal("Book #11");
        expect(result.totalDocs).to.equal(100);
        expect(result.limit).to.equal(10);
        expect(result.page).to.equal(2);
        expect(result.pagingCounter).to.equal(11);
        expect(result.hasPrevPage).to.equal(true);
        expect(result.hasNextPage).to.equal(true);
        expect(result.prevPage).to.equal(1);
        expect(result.nextPage).to.equal(3);
        expect(result.totalPages).to.equal(10);
      });
    });
  });

  describe("sorting", function () {
    var aggregate = Book.aggregate([
      {
        $match: {
          title: {
            $in: [/Book/i],
          },
        },
      },
    ]);
    it("with object ascending", function () {
      return Book.aggregatePaginate(aggregate, {
        sort: { date: "asc" },
        limit: 40,
      }).then((result) => {
        expect(result.docs).to.have.length(40);
        expect(result.docs[0].title).to.equal("Book #1");
        expect(result.docs[result.docs.length - 1].title).to.equal("Book #40");
      });
    });
    it("with object descending", function () {
      return Book.aggregatePaginate(aggregate, {
        sort: { date: -1 },
        limit: 50,
      }).then((result) => {
        expect(result.docs).to.have.length(50);
        expect(result.docs[0].title).to.equal("Book #100");
        expect(result.docs[result.docs.length - 1].title).to.equal("Book #51");
      });
    });
    it("with string ascending", function () {
      return Book.aggregatePaginate(aggregate, {
        sort: "date",
        limit: 10,
      }).then((result) => {
        expect(result.docs).to.have.length(10);
        expect(result.docs[0].title).to.equal("Book #1");
        expect(result.docs[result.docs.length - 1].title).to.equal("Book #10");
      });
    });
    it("with string descending", function () {
      return Book.aggregatePaginate(aggregate, {
        sort: "-date",
        limit: 10,
      }).then((result) => {
        expect(result.docs).to.have.length(10);
        expect(result.docs[0].title).to.equal("Book #100");
        expect(result.docs[result.docs.length - 1].title).to.equal("Book #91");
      });
    });
    it("with array ascending", function () {
      return Book.aggregatePaginate(aggregate, {
        sort: [["date", "asc"]],
        limit: 10,
      }).then((result) => {
        expect(result.docs).to.have.length(10);
        expect(result.docs[0].title).to.equal("Book #1");
        expect(result.docs[result.docs.length - 1].title).to.equal("Book #10");
      });
    });
    it("with array descending", function () {
      return Book.aggregatePaginate(aggregate, {
        sort: [["date", "desc"]],
        limit: 10,
      }).then((result) => {
        expect(result.docs).to.have.length(10);
        expect(result.docs[0].title).to.equal("Book #100");
        expect(result.docs[result.docs.length - 1].title).to.equal("Book #91");
      });
    });
  });

  describe("$lookup operator", function () {
    // Create a Product schema and model for testing $lookup
    before(async function () {
      // Clear any existing Product model
      if (mongoose.models.Product) {
        delete mongoose.models.Product;
      }

      const ProductSchema = new mongoose.Schema({
        name: String,
        price: Number,
        book: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Book",
        },
      });

      const Product = mongoose.model("Product", ProductSchema);

      // Create products linked to books
      const books = await Book.find().limit(10);
      const products = [];
      for (let i = 0; i < books.length; i++) {
        products.push({
          name: `Product for ${books[i].title}`,
          price: (i + 1) * 10,
          book: books[i]._id,
        });
        // Add multiple products for some books
        if (i < 3) {
          products.push({
            name: `Additional Product for ${books[i].title}`,
            price: (i + 1) * 15,
            book: books[i]._id,
          });
        }
      }
      await Product.create(products);
    });

    it("should work with $lookup using pipeline syntax", async function () {
      const result = await Book.aggregatePaginate(
        [
          { $match: {} },
          {
            $lookup: {
              from: "products",
              let: { bookId: "$_id" },
              as: "products",
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $eq: ["$book", "$$bookId"],
                    },
                  },
                },
                { $project: { name: 1, price: 1 } },
                { $sort: { price: 1 } },
              ],
            },
          },
        ],
        { page: 1, limit: 5 }
      );

      expect(result.docs).to.have.length(5);
      expect(result.totalDocs).to.equal(100);
      
      // Verify that products field exists and is populated for books that have products
      const firstBook = result.docs[0];
      expect(firstBook).to.have.property("products");
      expect(firstBook.products).to.be.an("array");
    });

    it("should work with $lookup using simple syntax", async function () {
      const result = await Book.aggregatePaginate(
        [
          { $match: {} },
          {
            $lookup: {
              from: "products",
              localField: "_id",
              foreignField: "book",
              as: "relatedProducts",
            },
          },
        ],
        { page: 1, limit: 5 }
      );

      expect(result.docs).to.have.length(5);
      expect(result.totalDocs).to.equal(100);
      
      // Verify that relatedProducts field exists
      const firstBook = result.docs[0];
      expect(firstBook).to.have.property("relatedProducts");
      expect(firstBook.relatedProducts).to.be.an("array");
    });

    it("should work with $lookup and useFacet: false", async function () {
      const result = await Book.aggregatePaginate(
        [
          { $match: {} },
          {
            $lookup: {
              from: "products",
              let: { bookId: "$_id" },
              as: "products",
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $eq: ["$book", "$$bookId"],
                    },
                  },
                },
              ],
            },
          },
        ],
        { page: 1, limit: 5, useFacet: false }
      );

      expect(result.docs).to.have.length(5);
      expect(result.totalDocs).to.equal(100);
      
      // Verify that products field exists
      const firstBook = result.docs[0];
      expect(firstBook).to.have.property("products");
      expect(firstBook.products).to.be.an("array");
    });

    it("should work with $lookup using prepagination", async function () {
      const result = await Book.aggregatePaginate(
        [
          { $match: {} },
          "__PREPAGINATE__",
          {
            $lookup: {
              from: "products",
              let: { bookId: "$_id" },
              as: "products",
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $eq: ["$book", "$$bookId"],
                    },
                  },
                },
              ],
            },
          },
        ],
        { page: 1, limit: 5 }
      );

      expect(result.docs).to.have.length(5);
      expect(result.totalDocs).to.equal(100);
      
      // Verify that products field exists
      const firstBook = result.docs[0];
      expect(firstBook).to.have.property("products");
      expect(firstBook.products).to.be.an("array");
    });
  });

  describe("stage order", function () {
    // Every pipeline has to return the same documents and total as a plain aggregation
    const lookupProducts = {
      $lookup: {
        from: "products",
        localField: "_id",
        foreignField: "book",
        as: "products",
      },
    };
    const addNumber = {
      $addFields: {
        number: { $toInt: { $arrayElemAt: [{ $split: ["$title", "#"] }, 1] } },
      },
    };
    const groupByLastDigit = {
      $group: { _id: { $mod: ["$number", 10] }, numbers: { $sum: "$number" } },
    };

    const pipelines = {
      "$match after $lookup": [
        lookupProducts,
        { $match: { products: { $ne: [] } } },
        { $sort: { date: 1 } },
      ],
      "$match after $addFields": [
        addNumber,
        { $match: { number: { $gt: 75 } } },
        { $sort: { number: 1 } },
      ],
      "$match after $project": [
        { $project: { name: "$title" } },
        { $match: { name: /#1/ } },
        { $sort: { name: 1 } },
      ],
      "$match after $group": [
        addNumber,
        groupByLastDigit,
        { $match: { numbers: { $gt: 500 } } },
        { $sort: { _id: 1 } },
      ],
      "$match after $limit": [
        { $sort: { date: 1 } },
        { $limit: 15 },
        { $match: { title: /#1/ } },
      ],
      $group: [addNumber, groupByLastDigit, { $sort: { _id: 1 } }],
      $unwind: [
        lookupProducts,
        { $unwind: "$products" },
        { $sort: { "products.price": 1, "products.name": 1 } },
      ],
      $limit: [{ $sort: { date: 1 } }, { $limit: 25 }],
    };

    for (const [name, pipeline] of Object.entries(pipelines)) {
      it(`should return the right documents and total with ${name}`, async function () {
        const expected = await Book.aggregate(pipeline);
        expect(expected).to.not.have.length(0);

        const result = await Book.aggregatePaginate(pipeline, {
          page: 2,
          limit: 4,
        });

        expect(result.totalDocs).to.equal(expected.length);
        expect(result.docs).to.deep.equal(expected.slice(4, 8));
      });
    }

    it("should only run the last count-preserving stages in the docs branch", async function () {
      const match = { $match: { title: /Book/ } };
      const sort = { $sort: { date: 1 } };
      let executed;
      const aggregate = Book.aggregate;
      Book.aggregate = function () {
        executed = aggregate.apply(this, arguments);
        return executed;
      };

      try {
        await Book.aggregatePaginate([addNumber, match, sort, lookupProducts], {
          page: 1,
          limit: 5,
        });
      } finally {
        Book.aggregate = aggregate;
      }

      expect(executed.pipeline()).to.deep.equal([
        addNumber,
        match,
        {
          $facet: {
            docs: [sort, lookupProducts, { $skip: 0 }, { $limit: 5 }],
            count: [{ $count: "count" }],
          },
        },
      ]);
    });
  });

  after(async function () {
    await mongoose.connection.db.dropDatabase();
  });

  after(async function () {
    await mongoose.disconnect();
  });
});
